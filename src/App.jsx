import { lazy, memo, Suspense, startTransition, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import sortBy from 'lodash/sortBy';
import { useVirtualizer } from '@tanstack/react-virtual';

const API_BASE_URL = 'https://hacker-news.firebaseio.com/v0';
const STORY_COUNT = 500;
const ROW_HEIGHT = 176;
const HERO_IMAGE_BASE = 'https://images.unsplash.com/photo-1495020689067-958852a7765e';
const HERO_IMAGE_SRC = `${HERO_IMAGE_BASE}?auto=format&fit=crop&w=1600&q=85`;
const HERO_IMAGE_SRCSET = [
  `${HERO_IMAGE_BASE}?auto=format&fit=crop&w=800&q=85 800w`,
  `${HERO_IMAGE_BASE}?auto=format&fit=crop&w=1200&q=85 1200w`,
  `${HERO_IMAGE_BASE}?auto=format&fit=crop&w=1600&q=85 1600w`,
].join(', ');
const HERO_IMAGE_SIZES = '(max-width: 900px) 100vw, 1200px';

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const StoryInsights = lazy(() => import('./StoryInsights'));

const StoryCard = memo(function StoryCard({ story, top, isSelected, onSelect }) {
  const formattedDate = story.time ? dateFormatter.format(new Date(story.time * 1000)) : 'No date';

  return (
    <article
      className={`story-card${isSelected ? ' is-selected' : ''}`}
      data-testid="article-item"
      style={{ transform: `translateY(${top}px)` }}
      tabIndex={0}
      role="button"
      onClick={() => onSelect(story)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(story);
        }
      }}
      aria-pressed={isSelected}
    >
      <div className="story-score">{story.score ?? 0}</div>
      <div className="story-body">
        <h3>{story.title || 'Untitled story'}</h3>
        <p>
          by <strong>{story.by || 'unknown'}</strong>
        </p>
        <p className="story-time">Published {formattedDate}</p>
        {story.url ? (
          <a href={story.url} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>
            Read original article
          </a>
        ) : null}
      </div>
    </article>
  );
});

export default function App() {
  const [stories, setStories] = useState([]);
  const [query, setQuery] = useState('');
  const [sortDescending, setSortDescending] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStoryId, setSelectedStoryId] = useState(null);
  const [showInsights, setShowInsights] = useState(false);
  const parentRef = useRef(null);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    const controller = new AbortController();

    const loadStories = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/topstories.json`, { signal: controller.signal });
        if (!response.ok) {
          throw new Error('Unable to load top stories.');
        }

        const storyIds = (await response.json()).slice(0, STORY_COUNT);
        const storyPromises = storyIds.map(async (storyId) => {
          const storyResponse = await fetch(`${API_BASE_URL}/item/${storyId}.json`, {
            signal: controller.signal,
          });

          if (!storyResponse.ok) {
            return null;
          }

          return storyResponse.json();
        });

        const storyResults = await Promise.all(storyPromises);
        setStories(storyResults.filter(Boolean));
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message || 'Unable to load stories.');
        }
      } finally {
        setLoading(false);
      }
    };

    loadStories();

    return () => controller.abort();
  }, []);

  const visibleStories = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();
    const filteredStories = stories.filter((story) =>
      (story.title || '').toLowerCase().includes(normalizedQuery)
    );

    const orderedStories = sortBy(filteredStories, 'score');
    return sortDescending ? orderedStories.reverse() : orderedStories;
  }, [deferredQuery, sortDescending, stories]);

  const rowVirtualizer = useVirtualizer({
    count: visibleStories.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 6,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const selectedStory = useMemo(() => {
    if (selectedStoryId == null) {
      return visibleStories[0] || null;
    }

    return visibleStories.find((story) => story.id === selectedStoryId) || visibleStories[0] || null;
  }, [selectedStoryId, visibleStories]);

  const handleSelectStory = (story) => {
    setSelectedStoryId(story.id);
  };

  return (
    <main className="page-shell">
      <section className="hero">
        <img
          data-testid="hero-image"
          src={HERO_IMAGE_SRC}
          srcSet={HERO_IMAGE_SRCSET}
          sizes={HERO_IMAGE_SIZES}
          width="1600"
          height="900"
          alt="A newsroom workspace with papers, a laptop, and camera equipment"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <div className="hero-copy">
          <p className="eyebrow">Hacker News aggregator</p>
          <h1>Fast news delivery with a small, virtualized DOM.</h1>
          <p>
            The optimized version parallelizes data fetching, trims the bundle, and keeps the main
            thread free for interaction.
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
        <button
          type="button"
          onClick={() => {
            startTransition(() => {
              setSortDescending((value) => !value);
            });
          }}
        >
          Sort by score {sortDescending ? 'descending' : 'ascending'}
        </button>
      </section>

      <section className="summary-row">
        <p>{loading ? 'Loading stories...' : `${visibleStories.length} stories shown`}</p>
        <button type="button" className="secondary-button" onClick={() => setShowInsights((value) => !value)}>
          {showInsights ? 'Hide' : 'Show'} insights
        </button>
      </section>

      {error ? <p className="error-text">{error}</p> : null}

      {showInsights ? (
        <Suspense fallback={<p className="status">Loading insights...</p>}>
          <StoryInsights story={selectedStory} storyCount={visibleStories.length} totalStories={stories.length} />
        </Suspense>
      ) : null}

      <section className="article-list" data-testid="article-list" ref={parentRef}>
        <div className="article-list-inner" style={{ height: `${rowVirtualizer.getTotalSize()}px` }}>
          {virtualItems.map((virtualItem) => {
            const story = visibleStories[virtualItem.index];

            if (!story) {
              return null;
            }

            return (
              <StoryCard
                key={story.id}
                story={story}
                top={virtualItem.start}
                isSelected={selectedStory?.id === story.id}
                onSelect={handleSelectStory}
              />
            );
          })}
        </div>
      </section>
    </main>
  );
}