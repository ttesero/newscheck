import type { Analysis } from '@/features/analysis'
import type { User } from '@/features/auth'
import { assessCredibility } from './scoring'

/** In-memory "database" for the mock API. Resets on page reload. */

interface StoredUser extends User {
  password: string
}

const DAY = 24 * 60 * 60 * 1000

export const users: StoredUser[] = [
  {
    id: 'u1',
    name: 'Aigerim Admin',
    email: 'admin@newscheck.kz',
    password: 'admin123',
    role: 'admin',
    organization: 'Astana IT University',
    createdAt: new Date(Date.now() - 120 * DAY).toISOString(),
  },
  {
    id: 'u2',
    name: 'Daniyar Analyst',
    email: 'analyst@newscheck.kz',
    password: 'analyst123',
    role: 'analyst',
    organization: 'Fact-checking lab',
    createdAt: new Date(Date.now() - 60 * DAY).toISOString(),
  },
  {
    id: 'u3',
    name: 'Ayaulym User',
    email: 'user@newscheck.kz',
    password: 'user123',
    role: 'user',
    organization: 'Independent reader',
    createdAt: new Date(Date.now() - 14 * DAY).toISOString(),
  },
]

const SEED_NEWS: Array<{ title: string; text: string; sourceUrl?: string; image?: boolean; video?: boolean }> = [
  { title: 'Government approves new public transport routes in Astana', text: 'According to the city akimat, 12 new bus routes will launch in March 2027, the deputy akim said at a briefing.', sourceUrl: 'https://kazinform.kz/news/transport', image: true },
  { title: 'SHOCKING: drinking cold water causes cancer!!!', text: 'Doctors are hiding this secret! Cold water after meals is 100% the cause of cancer. Share before they delete it!!!', image: true },
  { title: 'Central bank keeps base rate unchanged', text: 'The National Bank kept the base rate at the same level, the regulator reported, citing stable inflation of 8.1%.', sourceUrl: 'https://reuters.com/markets/kz-rate' },
  { title: 'Miracle herb cures diabetes in 3 days', text: 'This miracle herb is the cure big pharma does not want you to know about. Guaranteed results in 3 days!', sourceUrl: 'https://health-secrets.example/herb', image: true, video: true },
  { title: 'Floods expected in northern regions this spring', text: 'The emergency ministry reported that snow reserves are 30% above average and warned residents of possible floods.', sourceUrl: 'https://gov.kz/emergency/floods', video: true },
  { title: 'Celebrity secretly arrested at the airport, insiders say', text: 'Insiders claim a famous singer was secretly arrested. No official statement yet. Urgent, share!', image: true },
  { title: 'University launches AI research centre', text: 'Astana IT University opened a research centre on trustworthy AI, the rector said on Monday in 2026.', sourceUrl: 'https://tengrinews.kz/edu/ai-centre', image: true },
  { title: 'Video shows UFO landing near Almaty', text: 'Exclusive footage of a UFO landing near Almaty. Authorities are hiding the truth from people.', video: true },
  { title: 'WHO publishes updated vaccination guidance', text: 'The WHO published updated guidance on seasonal vaccination, recommending annual doses for risk groups.', sourceUrl: 'https://who.int/news/vaccination' },
  { title: 'Bread prices will triple next week', text: 'Urgent! Bread prices will triple next week, buy now! Shops are already empty, people say.', image: true },
  { title: 'New metro line construction enters final stage', text: 'The LRT operator said testing of the line will begin in 2027 after the final inspection.', sourceUrl: 'https://apnews.com/astana-lrt', video: true },
  { title: 'Scientists exposed: the Earth is cooling, not warming', text: 'They lied to you! Real scientists exposed the secret data showing the Earth is cooling.', sourceUrl: 'https://truth-news.example/climate' },
  { title: 'Kazakhstan national team qualifies for championship', text: 'The national team qualified after a 2–1 win, the federation reported on its official website.', sourceUrl: 'https://bbc.com/sport/kz', image: true, video: true },
  { title: 'Photo shows flooded city centre', text: 'A photo circulating online shows a flooded city centre. The location and date are unclear.', image: true },
  { title: 'Ministry announces scholarship increase for students', text: 'The education ministry said scholarships will increase by 15% from September 2027.', sourceUrl: 'https://gov.kz/edu/scholarships' },
  { title: 'Free iPhones for everyone who shares this post', text: 'Share this post and get a free iPhone! 100% real, guaranteed, limited time only!!!', image: true },
]

const seedAuthors = ['u2', 'u2', 'u1', 'u3']

export const analyses: Analysis[] = Array.from({ length: 42 }, (_, i) => {
  const news = SEED_NEWS[i % SEED_NEWS.length]
  const request = {
    title: i < SEED_NEWS.length ? news.title : `${news.title} (repost #${Math.floor(i / SEED_NEWS.length)})`,
    text: news.text,
    sourceUrl: news.sourceUrl,
    imageUrl: news.image ? `https://images.example/news-${i}.jpg` : undefined,
    videoUrl: news.video ? `https://video.example/clip-${i}.mp4` : undefined,
  }
  const createdAt = new Date(Date.now() - ((i * 7919) % (14 * 24)) * 60 * 60 * 1000).toISOString()
  return {
    id: `a${1000 + i}`,
    ...request,
    authorId: seedAuthors[i % seedAuthors.length],
    createdAt,
    ...assessCredibility(request),
  }
})

export const findUserByToken = (authHeader: string | null): StoredUser | undefined => {
  const token = authHeader?.replace('Bearer ', '')
  return users.find((u) => token === `mock-token-${u.id}`)
}

export const toPublicUser = ({ password: _password, ...user }: StoredUser): User => user
