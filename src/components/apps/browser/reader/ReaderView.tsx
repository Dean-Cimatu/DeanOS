import Wikipedia from './Wikipedia'
import HackerNews from './HackerNews'
import GitHub from './GitHub'
import { readerFor } from './routes'
import type { Open } from './api'

const VIEWS = { 'Wikipedia': Wikipedia, 'Hacker News': HackerNews, 'GitHub': GitHub }

/** The reader view for a URL that readerFor() recognised */
export default function ReaderView({ url, onOpen }: { url: string; onOpen: Open }) {
  const site = readerFor(url)
  if (!site) return null
  const View = VIEWS[site]
  return <View url={url} onOpen={onOpen} />
}
