import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { cmsSvc } from "@USupport-components-library/services";

import { useGetIsUserGuidesActive } from "./useGetIsUserGuidesActive";

const INITIAL_GUIDE_KEY = "getting-started-tour";
const SEEN_KEY = "provider-initial-guide-seen";

const readSeenIds = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(SEEN_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
};

const rememberGuide = (providerId) => {
  const seen = readSeenIds();
  if (seen.includes(providerId)) return;
  localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, providerId]));
};

export const useGetGuideVideo = (key, language, enabled) => {
  const { data: tutorial } = useQuery(
    ["tutorial", "provider", key, language],
    () => cmsSvc.getTutorial(key, language, "provider"),
    {
      enabled: enabled && Boolean(key && language),
      retry: 1,
    },
  );
  const video = tutorial?.video;

  return tutorial &&
    tutorial.key === key &&
    tutorial.platform === "provider" &&
    tutorial.locale === language &&
    video?.hls_url &&
    (!video.status || video.status === "ready")
    ? video.hls_url
    : null;
};

/**
 * Opens the specialist guide once per account on this browser.
 * Replay comes from the profile menu and does not depend on that memory.
 */
export const useInitialGuide = ({
  isAuthenticated,
  providerId,
  language,
  isDashboardReady,
  replayIntroGuide,
}) => {
  const isUserGuidesActive = useGetIsUserGuidesActive();
  const canShowInitialGuide =
    isUserGuidesActive && isAuthenticated && Boolean(providerId);
  const hasSeenGuide = providerId ? readSeenIds().includes(providerId) : true;
  const shouldLoadInitialGuide =
    canShowInitialGuide &&
    isDashboardReady &&
    replayIntroGuide !== true &&
    !hasSeenGuide;
  const canReplay =
    canShowInitialGuide && isDashboardReady && replayIntroGuide === true;
  const [activeInitialGuide, setActiveInitialGuide] = useState(null);

  useEffect(() => {
    if (!shouldLoadInitialGuide) return;
    if (activeInitialGuide?.providerId === providerId) return;

    setActiveInitialGuide({ providerId, language });
  }, [shouldLoadInitialGuide, providerId, language, activeInitialGuide]);

  const isActiveInitialGuide =
    Boolean(activeInitialGuide) &&
    (!providerId || activeInitialGuide.providerId === providerId);
  const guideLanguage = isActiveInitialGuide
    ? activeInitialGuide.language
    : language;
  const videoUrl = useGetGuideVideo(
    INITIAL_GUIDE_KEY,
    guideLanguage,
    shouldLoadInitialGuide || canReplay || isActiveInitialGuide,
  );

  return {
    initialGuide: canReplay
      ? { language, url: videoUrl }
      : isActiveInitialGuide
        ? { ...activeInitialGuide, url: videoUrl }
        : null,
    closeInitialGuide: () => {
      const seenId = activeInitialGuide?.providerId || providerId;
      if (seenId) rememberGuide(seenId);
      setActiveInitialGuide(null);
    },
  };
};
