import { useRef, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Typography,
} from "@mui/material";
import AddPhotoAlternateRoundedIcon from "@mui/icons-material/AddPhotoAlternateRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import {
  deleteResourceImage,
  uploadResourceImage,
} from "../services/resourceEndpoints";
import { ACCEPTED_IMAGE_TYPES, validateImageFile } from "../utils/imageValidation";

interface Props {
  resourceId: number;
  resourceName: string;
  imageUrl: string | null;
  onChange: () => void;
  onFeedback: (message: string, severity: "success" | "error") => void;
}

export default function ResourceImageManager({
  resourceId,
  resourceName,
  imageUrl,
  onChange,
  onFeedback,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    event.target.value = "";
    
    if (!file) return;

    const error = validateImageFile(file);
    if (error) {
      onFeedback(error, "error");
      return;
    }

    setBusy(true);
    try {
      await uploadResourceImage(resourceId, file);
      onFeedback(imageUrl ? "Imagen reemplazada" : "Imagen agregada", "success");
      onChange();
    } catch {
      onFeedback("Error al subir la imagen", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deleteResourceImage(resourceId);
      onFeedback("Imagen eliminada", "success");
      onChange();
    } catch {
      onFeedback("Error al eliminar la imagen", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        onChange={handleFile}
        style={{ display: "none" }}
      />

      <Box
        sx={{
          position: "relative",
          width: "100%",
          aspectRatio: "16 / 10",
          borderRadius: 2,
          overflow: "hidden",
          border: imageUrl ? "1px solid" : "1px dashed",
          borderColor: "divider",
          bgcolor: "action.hover",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
        }}
      >
        {imageUrl ? (
          <Box
            component="img"
            src={imageUrl}
            alt={`Imagen de ${resourceName}`}
            sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        ) : (
          !busy && (
            <>
              <Inventory2RoundedIcon sx={{ fontSize: 32, color: "text.disabled" }} />
              <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                Sin imagen
              </Typography>
            </>
          )
        )}

        {busy && (
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              bgcolor: imageUrl ? "rgba(0,0,0,0.35)" : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CircularProgress size={28} sx={imageUrl ? { color: "#fff" } : undefined} />
          </Box>
        )}
      </Box>

      <Box sx={{ display: "flex", gap: 1, mt: 1.5 }}>
        <Button
          size="small"
          variant="outlined"
          startIcon={<AddPhotoAlternateRoundedIcon />}
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          sx={{ fontSize: 12 }}
        >
          {imageUrl ? "Reemplazar" : "Agregar imagen"}
        </Button>
        {imageUrl && (
          <Button
            size="small"
            variant="outlined"
            color="error"
            startIcon={<DeleteRoundedIcon />}
            disabled={busy}
            onClick={handleDelete}
            sx={{ fontSize: 12 }}
          >
            Quitar
          </Button>
        )}
      </Box>

      <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.75 }}>
        JPG, PNG o WEBP hasta 5 MB.
      </Typography>
    </Box>
  );
}
