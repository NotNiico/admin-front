import { Alert, Button } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export default function ReportsLocked() {
  return (
    <Alert
      severity="info"
      action={
        <Button component={RouterLink} to="/mi-plan" color="inherit" size="small">
          Ver planes
        </Button>
      }
    >
      Los reportes de ocupación están incluidos en los planes Pro y Premium. Muestran qué espacios y recursos se
      reservan más, en qué horarios y cómo se resuelven las solicitudes.
    </Alert>
  );
}
