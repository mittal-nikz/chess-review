// The page of one lesson.
import { Redirect, useLocalSearchParams } from 'expo-router'
import TalkLesson from '../src/components/TalkLesson'
import { lessonById } from '../src/learn/lessons'

export default function LessonScreen() {
  const { id } = useLocalSearchParams()
  const lesson = lessonById[id]
  return lesson ? <TalkLesson key={id} lesson={lesson} /> : <Redirect href="/learn" />
}
