import { useContext } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { RootContext } from "#routes";

export const useGetIsUserGuidesActive = () => {
  const queryClient = useQueryClient();
  const { selectedCountry } = useContext(RootContext);
  const countryCode =
    selectedCountry?.value || localStorage.getItem("country");
  const fromList = queryClient
    .getQueryData(["countries"])
    ?.find((country) => country.value === countryCode);

  return (
    selectedCountry?.userGuidesActive === true ||
    fromList?.userGuidesActive === true
  );
};
