import React, { useState } from 'react';
import {
  Trophy,
  UserSearch,
  IdCard,
  Award,
  Users,
  Heart,
  CalendarDays,
  Palette,
  Leaf,
  FlaskConical,
  Landmark,
  Globe,
  Scale,
  FolderOpen,
  BookOpen
} from 'lucide-react';
import {
  CurrentAffairTopicDef,
  getTopicDefinition
} from '../utils/currentAffairsTopics';

export interface TopicIconProps {
  iconKey: CurrentAffairTopicDef['iconKey'];
  className?: string;
}

export const TopicIconGlyph: React.FC<TopicIconProps> = ({
  iconKey,
  className = 'w-5 h-5'
}) => {
  switch (iconKey) {
    case 'sports':
      return <Trophy className={className} />;
    case 'persons':
      return <UserSearch className={className} />;
    case 'appointments':
      return <IdCard className={className} />;
    case 'awards':
      return <Award className={className} />;
    case 'summits':
      return <Users className={className} />;
    case 'obituaries':
      return <Heart className={className} />;
    case 'days':
      return <CalendarDays className={className} />;
    case 'culture':
      return <Palette className={className} />;
    case 'environment':
      return <Leaf className={className} />;
    case 'science':
      return <FlaskConical className={className} />;
    case 'economy':
      return <Landmark className={className} />;
    case 'international':
      return <Globe className={className} />;
    case 'national':
      return <Scale className={className} />;
    case 'schemes':
      return <FolderOpen className={className} />;
    case 'books':
      return <BookOpen className={className} />;
    default:
      return <Scale className={className} />;
  }
};

export interface TopicLogoProps {
  imageUrl?: string;
  category?: string;
  title?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const TopicLogo: React.FC<TopicLogoProps> = ({
  imageUrl,
  category = '',
  title = '',
  size = 'md',
  className = ''
}) => {
  const [imgError, setImgError] = useState(false);

  const sizeMap = {
    xs: 'w-10 h-10 min-w-10 min-h-10',
    sm: 'w-12 h-12 min-w-12 min-h-12',
    md: 'w-14 h-14 min-w-14 min-h-14',
    lg: 'w-16 h-16 min-w-16 min-h-16',
    xl: 'w-20 h-20 min-w-20 min-h-20'
  };

  const iconSizeMap = {
    xs: 'w-4 h-4',
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-7 h-7',
    xl: 'w-8 h-8'
  };

  const topicDef = getTopicDefinition(category);

  // If valid image URL provided and no load error, render clean framed thumbnail
  if (imageUrl && !imgError) {
    return (
      <div
        className={`relative ${sizeMap[size]} rounded-xl overflow-hidden bg-slate-900 border border-slate-200 shrink-0 group ${className}`}
      >
        <img
          src={imageUrl}
          alt={title || topicDef.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
          onError={() => setImgError(true)}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent pointer-events-none" />
        <div
          className={`absolute bottom-1 right-1 w-5 h-5 rounded-md ${topicDef.iconBg} ${topicDef.iconColor} flex items-center justify-center shadow-xs pointer-events-none`}
        >
          <TopicIconGlyph iconKey={topicDef.iconKey} className="w-3 h-3" />
        </div>
      </div>
    );
  }

  // Fallback icon tile matched directly to one of the 15 Current Affairs topics
  return (
    <div
      className={`relative ${sizeMap[size]} rounded-xl ${topicDef.iconBg} ${topicDef.iconColor} border ${topicDef.ringColor} flex items-center justify-center shrink-0 ${className}`}
      title={topicDef.name}
    >
      <TopicIconGlyph iconKey={topicDef.iconKey} className={iconSizeMap[size]} />
    </div>
  );
};
