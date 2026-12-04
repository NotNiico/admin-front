import { Link as RouterLink } from "react-router-dom";
import { Link } from "@mui/material";
import type { FeedbackLink } from "../hooks/useSnackbar";

export default function FeedbackMessage({ message, link }: { message: string; link?: FeedbackLink }) {
  if (!link) return <>{message}</>;

  const index = message.indexOf(link.text);
  const anchor = (
    <Link component={RouterLink} to={link.to} color="inherit" sx={{ fontWeight: 600 }}>
      {link.text}
    </Link>
  );

  if (index === -1)
    return (
      <>
        {message} {anchor}
      </>
    );

  return (
    <>
      {message.slice(0, index)}
      {anchor}
      {message.slice(index + link.text.length)}
    </>
  );
}
