import { useEffect, useMemo, useState } from 'react';
import _ from 'lodash';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=2400&q=100';
const STORY_COUNT = 500;

function StoryCard({ story }) {
  const formattedDate = new Date((story.time || 0) * 1000).toLocaleString('en-US', {
    dateStyle: 'full',
    timeStyle: 'long'
  });

  return (
    <article className="story-card" data-testid="article-item">
      <div className="story-score">{story.score ?? 0}</div>
      <div className="story-body">
        <h3>{story.title || 'Untitled story'}</h3>
        <p>
          by <strong>{story.by || 'unknown'}</strong>
        </p>
        <p className="story-time">Published {formattedDate}</p>
        {story.url ? (
          <a href={story.url} target="_blank" rel="noreferrer">
            Read original article
          </a>
        ) : null}
      </div>
    </article>
  );
}

export default function App() {
  const [stories, setStories] = useState([]);
  const [query, setQuery] = useState('');
  const [sortDescending, setSortDescending] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadStories = async () => {
      setLoading(true);
      const idResponse = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
      const storyIds = await idResponse.json();
      const nextStories = [];

      for (const storyId of storyIds.slice(0, STORY_COUNT)) {
        const storyResponse = await fetch(`https://hacker-news.firebaseio.com/v0/item/${storyId}.json`);
        const storyData = await storyResponse.json();

        if (storyData && !cancelled) {
          nextStories.push(storyData);
        }
      }

      if (!cancelled) {
        setStories(nextStories);
        setLoading(false);
      }
    };

    loadStories().catch(() => {
      if (!cancelled) {
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const visibleStories = useMemo(() => {
    const filteredStories = stories.filter((story) =>
      (story.title || '').toLowerCase().includes(query.toLowerCase())
    );

    const orderedStories = _.sortBy(filteredStories, 'score');
    return sortDescending ? orderedStories.reverse() : orderedStories;
  }, [query, sortDescending, stories]);

  return (
    <main className="page-shell">
      <section className="hero">
        <img
          data-testid="hero-image"
          src={HERO_IMAGE}
          alt="A newsroom workspace with papers, a laptop, and camera equipment"
        />
        <div className="hero-copy">
          <p className="eyebrow">Hacker News aggregator</p>
          <h1>Performance-first news, intentionally slow to start.</h1>
          <p>
            This baseline version deliberately loads 500 stories the slow way so we can measure and
            fix the bottlenecks later.
          </p>
        </div>
      </section>

      <section className="controls">
        <label htmlFor="story-filter">Filter by title</label>
        <input
          id="story-filter"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search stories"
        />
        <button type="button" onClick={() => setSortDescending((value) => !value)}>
          Sort by score {sortDescending ? 'descending' : 'ascending'}
        </button>
      </section>

      <section className="stats">
        <span>{loading ? 'Loading stories...' : `${visibleStories.length} stories shown`}</span>
      </section>

      <section className="article-list" data-testid="article-list">
        {visibleStories.map((story) => (
          <StoryCard key={story.id} story={story} />
        ))}
      </section>
    </main>
  );
}