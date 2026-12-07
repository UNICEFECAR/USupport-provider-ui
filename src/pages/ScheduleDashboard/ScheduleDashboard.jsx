import React, { useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

import {
  Page,
  ScheduleDashboard as ScheduleDashboardBlock,
  DashboardIntroGuide,
} from "#blocks";
import { CancelConsultation, JoinConsultation } from "#backdrops";
import {
  useCustomNavigate as useNavigate,
  useGetIsUserGuidesActive,
  useGetProviderData,
  useInitialGuide,
  useIsLoggedIn,
} from "#hooks";

import "./schedule-dashboard.scss";

/**
 * ScheduleDashboard
 *
 * Combined provider schedule page (stats + calendar + upcoming consultations).
 *
 * @returns {JSX.Element}
 */
export const ScheduleDashboard = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const { t: tutorialT } = useTranslation("blocks", {
    keyPrefix: "tutorial-video",
  });
  const location = useLocation();
  const dashboardRef = useRef(null);
  const isAuthenticated = useIsLoggedIn() === true;
  const [providerQuery] = useGetProviderData();
  const loadedProviderId = providerQuery.data?.providerDetailId || "";
  const providerIdRef = useRef(loadedProviderId);
  if (loadedProviderId) providerIdRef.current = loadedProviderId;

  const providerId = loadedProviderId || providerIdRef.current;
  const isUserGuidesActive = useGetIsUserGuidesActive();
  const isReplayRequested = location.state?.replayIntroGuide === true;
  const { initialGuide, closeInitialGuide } = useInitialGuide({
    isAuthenticated,
    providerId,
    language: i18n.language,
    isDashboardReady: Boolean(providerId),
    replayIntroGuide: location.state?.replayIntroGuide,
  });
  const canReplayGuide =
    isAuthenticated && isUserGuidesActive && Boolean(providerId);
  const replayPlatformGuide = () => {
    navigate("/dashboard", { state: { replayIntroGuide: true } });
  };
  const handleCloseGuide = () => {
    closeInitialGuide();
    if (isReplayRequested) {
      navigate("/dashboard", {
        replace: true,
        state: { ...location.state, replayIntroGuide: false },
      });
    }
  };
  const [isCancelConsultationOpen, setIsCancelConsultationOpen] =
    useState(false);
  const [isJoinConsultationOpen, setIsJoinConsultationOpen] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState();

  const openCancelConsultation = (consultation) => {
    setSelectedConsultation(consultation);
    setIsCancelConsultationOpen(true);
  };
  const closeCancelConsultation = () => setIsCancelConsultationOpen(false);

  const openJoinConsultation = (consultation) => {
    setSelectedConsultation(consultation);
    setIsJoinConsultationOpen(true);
  };
  const closeJoinConsultation = () => setIsJoinConsultationOpen(false);

  const handleCancellationSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["calendar-data"] });
    queryClient.invalidateQueries({ queryKey: ["consultations-single-day"] });
    queryClient.invalidateQueries({ queryKey: ["upcoming-consultations"] });
    queryClient.invalidateQueries({ queryKey: ["consultations"] });
    queryClient.invalidateQueries({ queryKey: ["consultations-month"] });
    queryClient.invalidateQueries({ queryKey: ["available-slots"] });
  };

  return (
    <Page classes="page__schedule-dashboard" showGoBackArrow={false}>
      <div ref={dashboardRef}>
        <ScheduleDashboardBlock
          openJoinConsultation={openJoinConsultation}
          openCancelConsultation={openCancelConsultation}
        />
      </div>
      {canReplayGuide && (
        <div className="page__tutorial-sticky">
          <button
            type="button"
            className="tutorial-video__trigger"
            aria-label={tutorialT("getting-started-tour")}
            onClick={replayPlatformGuide}
          >
            <span className="tutorial-video__question" aria-hidden="true">
              ?
            </span>
            <span className="tutorial-video__label" aria-hidden="true">
              <span>{tutorialT("getting-started-tour")}</span>
            </span>
          </button>
        </div>
      )}
      {initialGuide && (
        <DashboardIntroGuide
          dashboardRef={dashboardRef}
          guide={initialGuide}
          onClose={handleCloseGuide}
        />
      )}

      {selectedConsultation && (
        <CancelConsultation
          isOpen={isCancelConsultationOpen}
          onClose={closeCancelConsultation}
          consultation={selectedConsultation}
          onSuccess={handleCancellationSuccess}
        />
      )}
      <JoinConsultation
        isOpen={isJoinConsultationOpen}
        onClose={closeJoinConsultation}
        consultation={selectedConsultation}
      />
    </Page>
  );
};
