import React, { useState } from 'react';
import { Star } from 'lucide-react';

export const StarRating = ({
  rating = 0,
  maxStars = 5,
  interactive = false,
  onChange = () => {},
  size = 'md',
  showNumber = false,
}) => {
  const [hoverRating, setHoverRating] = useState(0);

  const starSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-7 h-7',
    xl: 'w-9 h-9',
  };

  const currentSize = starSizes[size] || starSizes.md;

  return (
    <div className="inline-flex items-center space-x-1">
      <div className="flex items-center space-x-0.5">
        {[...Array(maxStars)].map((_, index) => {
          const starValue = index + 1;
          const isFilled =
            interactive
              ? starValue <= (hoverRating || rating)
              : starValue <= Math.round(rating);

          return (
            <button
              key={index}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange(starValue)}
              onMouseEnter={() => interactive && setHoverRating(starValue)}
              onMouseLeave={() => interactive && setHoverRating(0)}
              className={`${
                interactive
                  ? 'cursor-pointer transition-transform hover:scale-110 focus:outline-none'
                  : 'cursor-default'
              } p-0.5`}
            >
              <Star
                className={`${currentSize} ${
                  isFilled
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-300 fill-transparent'
                } transition-colors duration-150`}
              />
            </button>
          );
        })}
      </div>
      {showNumber && (
        <span className="text-sm font-semibold text-slate-700 ml-1.5">
          {Number(rating).toFixed(1)}
        </span>
      )}
    </div>
  );
};
