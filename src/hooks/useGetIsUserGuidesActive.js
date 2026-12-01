import { useQuery, useQueryClient } from "@tanstack/react-query";

/**
 * Countries are loaded by Page. This reads that cache so a guide can
 * stay hidden until the selected country turns tutorials on.
 */
export const useGetIsUserGuidesActive = () => {
  const queryClient = useQueryClient();
  const { data: countries } = useQuery(
    ["countries"],
    () => queryClient.getQueryData(["countries"]) || null,
    { enabled: false },
  );
  const country = localStorage.getItem("country");

  return (
    countries?.find((item) => item.value === country)?.userGuidesActive === true
  );
};
