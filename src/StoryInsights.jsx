export default function StoryInsights({ story, storyCount, totalStories }) {
  return (
    <aside className="insights-panel">
      <p className="eyebrow">Lazy loaded panel</p>
      <h2>Story insights</h2>
      <p className="insights-stats">
        {storyCount} visible of {totalStories} total stories
      </p>

      {story ? (
        <div className="insights-card">
          <h3>{story.title}</h3>
          <dl>
            <div>
              <dt>Author</dt>
              <dd>{story.by || 'unknown'}</dd>
            </div>
            <div>
              <dt>Score</dt>
              <dd>{story.score ?? 0}</dd>
            </div>
            <div>
              <dt>Story ID</dt>
              <dd>{story.id}</dd>
            </div>
          </dl>
        </div>
      ) : (
        <p className="insights-empty">Pick a story to see a small detail panel.</p>
      )}
    </aside>
  );
}