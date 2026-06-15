import React from 'react';

const Loader = () => {
  return (
    <div className="flex items-center justify-center min-h-[calc(100dvh-64px)] w-full">
      <div className="relative flex items-center justify-center">
        {/* Outer glowing ring */}
        <div className="w-12 h-12 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
        {/* Inner reverse spinner */}
        <div className="absolute w-8 h-8 rounded-full border-2 border-cyan-500/10 border-b-cyan-400 animate-spin [animation-duration:1.5s] [animation-direction:reverse]"></div>
        {/* Glowing core */}
        <div className="absolute w-3 h-3 rounded-full bg-violet-500 animate-pulse shadow-[0_0_8px_rgba(168,85,247,0.8)]"></div>
      </div>
    </div>
  );
};

export default Loader;
