import { useEffect, useState } from "react";
import { Alert, Link } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { getMyOrganization } from "../services/organizationEndpoints";
import { getMySubscription } from "../services/subscriptionEndpoints";
import { hasCompleteLocation } from "../utils/organizationLocation";

type Reason = "location" | "plan" | "disabled" | "unknown";

const MY_ORGANIZATION = (
  <Link component={RouterLink} to="/mi-organizacion">
    Mi organización
  </Link>
);

const MY_PLAN = (
  <Link component={RouterLink} to="/mi-plan">
    Mi plan
  </Link>
);

export default function CoworkingDisabledAlert({ locationOnly = false }: { locationOnly?: boolean }) {
  const [reason, setReason] = useState<Reason | null>(null);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const [org, subscription] = await Promise.all([getMyOrganization(), getMySubscription()]);
        if (ignore) return;
        if (!subscription.plan.coworkingEnabled) setReason("plan");
        else if (!hasCompleteLocation(org)) setReason("location");
        else setReason("disabled");
      } catch {
        if (!ignore) setReason("unknown");
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, []);

  if (reason === null || (locationOnly && reason !== "location")) return null;

  if (reason === "location") {
    return (
      <Alert severity="info">
        El coworking público ya está incluido en tu plan, pero no se activa hasta que la organización tenga cargada
        su ubicación: dirección, ciudad y coordenadas.{" "}
        {locationOnly ? (
          'Se carga con "Editar ubicación".'
        ) : (
          <>Se carga desde {MY_ORGANIZATION}.</>
        )}
      </Alert>
    );
  }

  if (reason === "plan") {
    return (
      <Alert severity="warning">
        Tu plan no incluye el coworking público. Los planes que lo incluyen se ven en {MY_PLAN}.
      </Alert>
    );
  }

  return (
    <Alert severity="warning">
      Tu organización no tiene habilitado el coworking público. Se habilita desde {MY_ORGANIZATION}, siempre que
      el plan lo incluya.
    </Alert>
  );
}
