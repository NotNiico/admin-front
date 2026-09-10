import { useRef, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import AddPhotoAlternateRoundedIcon from "@mui/icons-material/AddPhotoAlternateRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import ImageFrame from "./ImageFrame";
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

      <ImageFrame filled={!!imageUrl} busy={busy}>
        {imageUrl ? (
          <Box
            component="img"
            src={imageUrl}
            alt={`Imagen de ${resourceName}`}
            decoding="async"
            sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        ) : (
          <>
            <Inventory2RoundedIcon sx={{ fontSize: 32, color: "text.disabled" }} />
            <Typography variant="body2" color="text.secondary">
              Sin imagen
            </Typography>
          </>
        )}
      </ImageFrame>

      <Box sx={{ display: "flex", gap: 1, mt: 1.5 }}>
        <Button
          variant="outlined"
          startIcon={<AddPhotoAlternateRoundedIcon />}
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {imageUrl ? "Reemplazar" : "Agregar imagen"}
        </Button>
        {imageUrl && (
          <Button
            variant="danger"
            startIcon={<DeleteRoundedIcon />}
            disabled={busy}
            onClick={handleDelete}
          >
            Quitar
          </Button>
        )}
      </Box>

      <Typography variant="metaText" sx={{ mt: 0.75, display: "block" }}>
        JPG, PNG o WEBP hasta 5 MB.
      </Typography>
    </Box>
  );
}
