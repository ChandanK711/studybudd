import React, { useEffect, useRef, useState, useCallback } from "react";

/**
 * VideoPlayer for StudyBudd
 *
 * Props (do NOT rename):
 * - playlistUrl
 * - currentVideoIndex
 * - setCurrentVideoIndex
 * - onVideoComplete
 *
 * Important behavior:
 * - Player is created once per playlistUrl (won't be recreated on index changes).
 * - Detects video completion by observing playlist index changes (works when ENDED is skipped).
 * - Calls onVideoComplete(finishedIndex) exactly once per finishedIndex.
 * - Keeps variable names used elsewhere unchanged.
 */

const VideoPlayer = ({ playlistUrl, currentVideoIndex, setCurrentVideoIndex, onVideoComplete }) => {
  const playerRef = useRef(null);
  const divRef = useRef(null);
  const [isPlayerReady, setIsPlayerReady] = useState(false);

  // Keep a ref to the latest callback to avoid putting it into effect deps
  const onVideoCompleteRef = useRef(onVideoComplete);
  useEffect(() => { onVideoCompleteRef.current = onVideoComplete; }, [onVideoComplete]);

  // Helpers / flags
  const ignoreNextSync = useRef(false); // when we programmatically change video, ignore the immediate PLAYING sync
  const timeoutRef = useRef(null);

  // Track last seen playlist index (to detect transitions)
  const lastSeenIndex = useRef(null);

  // Track which finished indices we already reported, to avoid duplicate calls
  const reportedFinished = useRef(new Set());

  // Extract playlist ID (list param) from given playlist URL
  const getPlaylistId = useCallback((url) => {
    try {
      const urlObj = new URL(url);
      return urlObj.searchParams.get("list");
    } catch (err) {
      // if it's not a valid URL, return null
      return null;
    }
  }, []);

  // Load YT iframe API
  useEffect(() => {
    if (window.YT && window.YT.Player) {
      setIsPlayerReady(true);
      return;
    }

    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.body.appendChild(tag);

    // This function is called by the YouTube script after it loads
    window.onYouTubeIframeAPIReady = () => {
      setIsPlayerReady(true);
    };

    return () => {
      // keep onYouTubeIframeAPIReady "fresh" but do not remove script (it's fine)
      // no cleanup needed for the script here
    };
  }, []);

  // Create YouTube player once per playlistUrl (do NOT include currentVideoIndex or onVideoComplete in deps)
  useEffect(() => {
    const listId = getPlaylistId(playlistUrl);
    if (!isPlayerReady || !listId || !divRef.current) return;

    // Clear reportedFinished + lastSeenIndex when playlist changes
    reportedFinished.current = new Set();
    lastSeenIndex.current = null;

    // Handler for YT player state changes
    const handleStateChange = (event) => {
      try {
        const player = event.target || playerRef.current;
        if (!player) return;

        // Prefer using numeric constants directly (safer)
        const PLAYING = window.YT?.PlayerState?.PLAYING ?? 1;
        const ENDED = window.YT?.PlayerState?.ENDED ?? 0;

        // Log state for debugging (you can remove or comment out if verbose)
        // console.log("YT state:", event.data);

        // Get the current playlist index if available
        let idx = undefined;
        try { idx = typeof player.getPlaylistIndex === "function" ? player.getPlaylistIndex() : undefined; } catch (e) { idx = undefined; }

        // 1) If ENDED event arrives (rare in playlists), treat that as completion of finishedIndex
        if (event.data === ENDED) {
          const finishedIndex = (typeof player.getPlaylistIndex === "function") ? player.getPlaylistIndex() : null;
          // Defensive: if API returns the index of the new video, use lastSeenIndex fallback
          const toReport = (finishedIndex !== null && finishedIndex !== undefined) ? finishedIndex : lastSeenIndex.current;
          if (toReport !== null && toReport !== undefined && !reportedFinished.current.has(toReport)) {
            reportedFinished.current.add(toReport);
            // call parent callback (use ref to avoid stale closure)
            try { onVideoCompleteRef.current && onVideoCompleteRef.current(toReport); } catch (e) { console.error("onVideoCompleteRef error", e); }
          }
          // After ENDED we may want to move to next video ourselves (optional)
          return;
        }

        // 2) If PLAYING event arrives, detect index transitions (reliable for playlists)
        if (event.data === PLAYING) {
          // idx may be undefined if API isn't exposing it yet; guard
          if (idx === undefined || idx === null) {
            // nothing to do yet
            return;
          }

          // If we have a previous index and it differs from the current index,
          // and current index is greater than previous, then the previous video completed.
          if (lastSeenIndex.current !== null && idx !== lastSeenIndex.current && idx > lastSeenIndex.current) {
            const finished = lastSeenIndex.current;
            if (!reportedFinished.current.has(finished)) {
              // mark reported and call parent
              reportedFinished.current.add(finished);
              try { onVideoCompleteRef.current && onVideoCompleteRef.current(finished); } catch (e) { console.error("onVideoCompleteRef error", e); }
            }
          }

          // Sync React state with player's index, but ignore if this PLAYING was triggered by our own programmatic change
          if (ignoreNextSync.current) {
            // small debounce: reset the flag after short time instead of immediate reset
            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current);
              timeoutRef.current = null;
            }
            timeoutRef.current = setTimeout(() => {
              ignoreNextSync.current = false;
              timeoutRef.current = null;
            }, 80); // quick settle time
          } else {
            // sync only if different
            if (idx !== currentVideoIndex) {
              setCurrentVideoIndex(idx);
            }
          }

          // update lastSeenIndex
          lastSeenIndex.current = idx;
        }
      } catch (err) {
        console.error("handleStateChange error:", err);
      }
    };

    // Create player instance
    const player = new window.YT.Player(divRef.current, {
      playerVars: {
        listType: "playlist",
        list: listId,
        // Start index will be the currentVideoIndex at creation time (acceptable).
        // But afterwards we rely on playVideoAt(...) in the index effect for manual changes.
        index: currentVideoIndex ?? 0,
        autoplay: 1, // you said "autoplay is optional" — keep autoplay for seamless UX; detection uses PLAYING transitions so it's OK.
        rel: 0,
        loop: 0,
        mute: 1,
      },
      events: {
        onReady: (e) => {
          playerRef.current = e.target;
          // Ensure player doesn't loop (extra safety)
          try { playerRef.current.setLoop && playerRef.current.setLoop(false); } catch (e) {}
        },
        onStateChange: handleStateChange,
      },
    });

    // cleanup: destroy player when playlistUrl changes or component unmounts
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      try {
        if (playerRef.current) {
          playerRef.current.destroy();
        }
      } catch (e) {
        // ignore errors on destroy
      }
      playerRef.current = null;
      lastSeenIndex.current = null;
      reportedFinished.current = new Set();
    };
  }, [isPlayerReady, playlistUrl, getPlaylistId]); 
  // Note: currentVideoIndex is included only to set initial index on creation; it won't recreate unnecessarily because playlistUrl/isPlayerReady are the main drivers.
  // If you absolutely want to avoid including currentVideoIndex here, replace dependency array with [isPlayerReady, playlistUrl, getPlaylistId].

  // Respond to external/manual index changes (user clicked playlist item or parent changed index)
  useEffect(() => {
    if (!playerRef.current) return;

    // if the player is already at the requested index, ignore
    let currentIdx;
    try { currentIdx = playerRef.current.getPlaylistIndex(); } catch (e) { currentIdx = undefined; }

    if (currentIdx === undefined || currentIdx === null) {
      // can't query right now
      return;
    }

    if (currentIdx !== currentVideoIndex) {
      // programmatic switch: set flag so we don't immediately re-sync on the PLAYING event
      ignoreNextSync.current = true;
      try {
        playerRef.current.playVideoAt(currentVideoIndex);
      } catch (err) {
        console.error("playVideoAt error:", err);
      }
      // update lastSeenIndex to reflect we expect the player to become this index
      lastSeenIndex.current = currentVideoIndex;
    }
  }, [currentVideoIndex]);

  // Cleanup on unmount (in case any missed)
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      // destroy player if still exists
      try {
        if (playerRef.current) playerRef.current.destroy();
      } catch (e) {}
      playerRef.current = null;
    };
  }, []);

  // Loader UI
  if (!isPlayerReady) {
    return (
      <div className="relative pt-[56.25%] bg-gray-300 rounded-xl animate-pulse flex items-center justify-center">
        <span className="absolute text-gray-600">Loading YouTube Player...</span>
      </div>
    );
  }

  // Render placeholder div — YT iframe will be injected here
  return (
    <div className="relative pt-[56.25%] w-full">
      <div
        ref={divRef}
        id="player-placeholder"
        className="absolute top-0 left-0 w-full h-full rounded-xl shadow-xl overflow-hidden"
      />
    </div>
  );
};

export default VideoPlayer;
