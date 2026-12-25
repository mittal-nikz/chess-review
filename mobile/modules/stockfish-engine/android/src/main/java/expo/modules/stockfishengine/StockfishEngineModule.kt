package expo.modules.stockfishengine

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.IOException
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicInteger
import kotlin.concurrent.thread

// Runs native Stockfish processes and passes UCI lines to and from JavaScript.
// Each engine is its own process, so several can search side by side.
class StockfishEngineModule : Module() {
  private val engines = ConcurrentHashMap<Int, Process>()
  private val nextId = AtomicInteger(1)

  override fun definition() = ModuleDefinition {
    Name("StockfishEngine")
    Events("onLine", "onExit")

    Function("cores") { Runtime.getRuntime().availableProcessors() }

    Function("start") {
      val process = ProcessBuilder(enginePath()).redirectErrorStream(true).start()
      val id = nextId.getAndIncrement()
      engines[id] = process
      thread(isDaemon = true) { readLines(id, process) }
      id
    }

    Function("send") { id: Int, command: String ->
      try {
        engines[id]?.outputStream?.run {
          write("$command\n".toByteArray())
          flush()
        }
      } catch (e: IOException) {
        // The process has gone; readLines reports it.
      }
    }

    Function("stop") { id: Int ->
      engines.remove(id)?.destroy()
    }

    OnDestroy {
      engines.values.forEach { it.destroy() }
      engines.clear()
    }
  }

  private fun readLines(id: Int, process: Process) {
    try {
      process.inputStream.bufferedReader().forEachLine { line ->
        // Only the lines the app reads; the rest would just cost time.
        val wanted = line.startsWith("bestmove") || line == "uciok" || line == "readyok" ||
          (line.startsWith("info depth") && line.contains(" pv "))
        if (wanted) sendEvent("onLine", mapOf("id" to id, "line" to line))
      }
    } catch (e: IOException) {
      // Stream closed because the engine was stopped.
    }
    // Still listed means it ended by itself, not through stop().
    if (engines.remove(id) != null) sendEvent("onExit", mapOf("id" to id))
  }

  // The engine is packaged as a native library so Android lets it run. Newer
  // processors get the faster dot-product build; both give the same results.
  private fun enginePath(): String {
    val context = requireNotNull(appContext.reactContext) { "No Android context" }
    val folder = context.applicationInfo.nativeLibraryDir
    val fast = File(folder, "libstockfishdotprod.so")
    val dotProduct = fast.exists() && File("/proc/cpuinfo").readText().contains("asimddp")
    return if (dotProduct) fast.absolutePath else File(folder, "libstockfish.so").absolutePath
  }
}
