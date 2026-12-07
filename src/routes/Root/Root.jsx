import React, { useCallback, useState, useEffect, useRef } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";

import { IdleTimer } from "@USupport-components-library/src";
import { userSvc } from "@USupport-components-library/services";
import {
  getCountryFromSubdomain,
  constructWebsiteUrl,
  redirectToUrl,
  getCountryDefaultLanguage,
  getLanguageFromUrl,
} from "@USupport-components-library/utils";

import { AppUpdateModal } from "#blocks";
import { reloadApp } from "../../utils/reloadApp.js";
import {
  useAppVersionCheck,
  useEventListener,
  useGetProviderData,
} from "#hooks";

import {
  NotFound,
  ContactUs,
  NotificationPreferencesPage,
  Login,
  PrivacyPolicy,
  FAQ,
  Welcome,
  ForgotPassword,
  ResetPassword,
  EditProfileDetails,
  ProviderOverview,
  ActivityHistory,
  Consultations,
  Clients,
  SchedulerTemplate,
  CookiePolicy,
  TermsOfUse,
  ScheduleDashboard,
  // Consultation,
  Notifications,
  Reports,
  Campaigns,
  AddCampaignAvailability,
  CampaignDetails,
  CustomersQA,
  PlatformRating,
  JitsiRoom,
} from "#pages";

import { ProtectedRoute, CountryValidationRoute } from "../../routes";
const RootContext = React.createContext();

const allLangs = ["en", "ru", "kk", "pl", "uk", "hy", "ro", "el"];

const LanguageLayout = () => {
  let { language } = useParams();

  if (!language) {
    language = getCountryDefaultLanguage();
  }
  if (!allLangs.includes(language) || !language) {
    return <Navigate to={`/provider/${language}`} replace />;
  }
  return (
    <Routes>
      <Route
        path="my-qa"
        element={
          <ProtectedRoute>
            <CustomersQA />
          </ProtectedRoute>
        }
      />
      <Route
        path="clients"
        element={
          <ProtectedRoute>
            <Clients />
          </ProtectedRoute>
        }
      />
      <Route
        path="contact-us"
        element={
          <ProtectedRoute>
            <ContactUs />
          </ProtectedRoute>
        }
      />
      <Route
        path="activity-history"
        element={
          <ProtectedRoute>
            <ActivityHistory />
          </ProtectedRoute>
        }
      />
      <Route
        path="notification-preferences"
        element={
          <ProtectedRoute>
            <NotificationPreferencesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="login"
        element={
          <CountryValidationRoute>
            <Login />
          </CountryValidationRoute>
        }
      />
      <Route
        path="dashboard"
        element={
          <ProtectedRoute>
            <ScheduleDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="schedule"
        element={<Navigate to={`/provider/${language}/dashboard`} replace />}
      />
      <Route
        path="notifications"
        element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        }
      />
      {/* <Route
      path="consultation"
      element={
        <ProtectedRoute>
          <Consultation />
        </ProtectedRoute>
      }
    /> */}
      <Route
        path="consultation"
        element={
          <ProtectedRoute>
            <JitsiRoom />
            {/* <Consultation /> */}
          </ProtectedRoute>
        }
      />
      <Route
        path="profile"
        element={<Navigate to={`/provider/${language}/dashboard`} replace />}
      />
      <Route
        path="profile/details"
        element={
          <ProtectedRoute>
            <ProviderOverview />
          </ProtectedRoute>
        }
      />
      <Route
        path="profile/details/edit"
        element={
          <ProtectedRoute>
            <EditProfileDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="calendar/template"
        element={
          <ProtectedRoute>
            <SchedulerTemplate />
          </ProtectedRoute>
        }
      />
      <Route
        path="calendar"
        element={<Navigate to={`/provider/${language}/dashboard`} replace />}
      />
      <Route
        path="privacy-policy"
        element={
          <CountryValidationRoute>
            <PrivacyPolicy />
          </CountryValidationRoute>
        }
      />
      <Route
        path="cookie-policy"
        element={
          <CountryValidationRoute>
            <CookiePolicy />
          </CountryValidationRoute>
        }
      />
      <Route
        path="terms-of-use"
        element={
          <CountryValidationRoute>
            <TermsOfUse />
          </CountryValidationRoute>
        }
      />
      <Route
        path="forgot-password"
        element={
          <CountryValidationRoute>
            <ForgotPassword />
          </CountryValidationRoute>
        }
      />
      <Route
        path="reset-password"
        element={
          <CountryValidationRoute>
            <ResetPassword />
          </CountryValidationRoute>
        }
      />
      <Route
        path="faq"
        element={
          <ProtectedRoute>
            <FAQ />
          </ProtectedRoute>
        }
      />
      <Route
        path="consultations"
        element={
          <ProtectedRoute>
            <Consultations />
          </ProtectedRoute>
        }
      />
      <Route
        path="reports"
        element={
          <ProtectedRoute>
            <Reports />
          </ProtectedRoute>
        }
      />
      <Route
        path="campaigns"
        element={
          <ProtectedRoute>
            <Campaigns />
          </ProtectedRoute>
        }
      />
      <Route
        path="campaigns/add-availability"
        element={
          <ProtectedRoute>
            <AddCampaignAvailability />
          </ProtectedRoute>
        }
      />
      <Route
        path="campaigns/details/:id"
        element={
          <ProtectedRoute>
            <CampaignDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="platform-rating"
        element={
          <ProtectedRoute>
            <PlatformRating />
          </ProtectedRoute>
        }
      />
      <Route path="login" element={<Login />} />
      <Route path="privacy-policy" element={<PrivacyPolicy />} />
      <Route path="forgot-password" element={<ForgotPassword />} />
      <Route path="reset-password" element={<ResetPassword />} />
      <Route path="faq" element={<FAQ />} />
      <Route path="/" element={<Welcome />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default function Root() {
  const token = localStorage.getItem("token");
  const [loggedIn, setLoggedIn] = useState(!!token);
  const [selectedCountry, setSelectedCountry] = useState(null);

  let language = localStorage.getItem("language");
  if (!language) {
    const languageFromUrl = getLanguageFromUrl();
    if (allLangs.includes(languageFromUrl)) {
      language = languageFromUrl;
    } else {
      language = getCountryDefaultLanguage();
    }
  }

  const { t } = useTranslation("root");

  const enabled = !!token && loggedIn;
  useGetProviderData(null, enabled);

  const logoutHandler = useCallback(() => {
    setLoggedIn(false);
  }, []);

  useEventListener("logout", logoutHandler);

  const loginHandler = useCallback(() => {
    setLoggedIn(true);
  }, []);

  useEventListener("login", loginHandler);

  useQuery({
    queryKey: ["addPlatformAccess"],
    queryFn: async () => {
      return await userSvc.addPlatformAccess("provider");
    },
    staleTime: Infinity,
    refetchInterval: false,
  });

  const location = useLocation();
  // Ask long-open tabs to refresh once a newer version is deployed
  const { isUpdateModalOpen, remindLater } = useAppVersionCheck();
  const [hideIdleTimer, setHideIdleTimer] = useState(false);

  const previousLocation = useRef();
  const leaveConsultationFn = useRef(null);

  // If the user is in a consultation and navigates to a different page through
  // some of the tabs we have to make sure that he will be disconnected from the consultation
  // This is done by placing the leaveConsultationFn ref in the RootContext so it can be accessible everywhere
  // and then setting it to the "leaveConsultation" function in the "Consultation" page
  useEffect(() => {
    const currentUrl = location.pathname.split("/").pop();
    if (
      previousLocation.current === "consultation" &&
      currentUrl !== "consultation"
    ) {
      if (leaveConsultationFn.current) {
        leaveConsultationFn.current();
      }
    }

    previousLocation.current = currentUrl;

    if (currentUrl === "consultation") {
      setHideIdleTimer(true);
    } else if (hideIdleTimer) {
      setHideIdleTimer(false);
    }
  }, [location]);

  const country = getCountryFromSubdomain();

  if (country === "RO") {
    const websiteUrl = constructWebsiteUrl("");
    redirectToUrl(websiteUrl);
  }

  return (
    <RootContext.Provider
      value={{
        leaveConsultationFn,
        selectedCountry,
        setSelectedCountry,
      }}
    >
      {loggedIn && !hideIdleTimer && (
        <IdleTimer
          t={t}
          setLoggedIn={setLoggedIn}
          NavigateComponent={Navigate}
        />
      )}
      <Routes>
        <Route
          path="/provider"
          element={<Navigate to={`/provider/${language}`} replace />}
        />
        <Route
          path="/provider/"
          element={<Navigate to={`/provider/${language}`} replace />}
        />
        <Route path="/provider/:language/*" element={<LanguageLayout />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <AppUpdateModal
        isOpen={isUpdateModalOpen}
        onRefresh={reloadApp}
        onLater={remindLater}
      />
    </RootContext.Provider>
  );
}

export { Root, RootContext };
