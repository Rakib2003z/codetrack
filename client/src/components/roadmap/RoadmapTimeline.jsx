import React from 'react';
import FocusTopicCard from './FocusTopicCard';

export const RoadmapTimeline = ({ focusTopics = [] }) => {
  if (!focusTopics || focusTopics.length === 0) {
    return <div className="text-center py-8 text-slate-500 dark:text-slate-400">No focus topics available in this roadmap.</div>;
  }

  return (
    <div className="space-y-6">
      {focusTopics.map((topicCard, index) => (
        <FocusTopicCard key={topicCard.topic || index} topicCard={topicCard} index={index} />
      ))}
    </div>
  );
};

export default RoadmapTimeline;
