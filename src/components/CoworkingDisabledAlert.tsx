import { Alert, Link } from "@mui/material";
import { SUPPORT_EMAIL } from "../utils/support";

export default function CoworkingDisabledAlert() {
  return (
    <Alert severity="warning">
      Tu organización todavía no tiene habilitado el coworking. Para habilitarlo, escribinos a{" "}
      <Link href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</Link>.
    </Alert>
  );
}
