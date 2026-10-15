import { Link } from "@mui/material";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import { locationLine, mapUrl, type OrganizationLocation } from "../utils/organizationLocation";

export default function OrganizationLocationLink({ location }: { location: OrganizationLocation }) {
  const text = locationLine(location) || location.address;

  if (location.latitude === null || location.longitude === null) return <>{text || "—"}</>;

  return (
    <Link
      href={mapUrl(location.latitude, location.longitude)}
      target="_blank"
      rel="noopener"
      underline="hover"
      sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}
    >
      {text}
      <OpenInNewRoundedIcon sx={{ fontSize: 14 }} />
    </Link>
  );
}
