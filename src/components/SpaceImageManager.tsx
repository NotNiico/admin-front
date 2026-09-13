import { useRef, useState } from "react";
import { Box, Button, IconButton, Tooltip, Typography } from "@mui/material";
import AddPhotoAlternateRoundedIcon from "@mui/icons-material/AddPhotoAlternateRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import ImageFrame from "./ImageFrame";
import {
  MAX_SPACE_IMAGES,
  deleteSpaceImage,
  uploadSpaceImage,
  type SpaceImageDto,
} from "../services/spaceEndpoints";
import { ACCEPTED_IMAGE_TYPES, validateImageFile } from "../utils/imageValidation";

interface Props {
  spaceId: number;
  spaceName: string;
  images: SpaceImageDto[];
  onChange: () => void;
  onFeedback: (message: string, severity: "success" | "error") => void;
}

export default function SpaceImageManager({
  spaceId,
  spaceName,
  images,
  onChange,
  onFeedback,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [mainIndex, setMainIndex] = useState(0);

  const atLimit = images.length >= MAX_SPACE_IMAGES;
  const main = images[Math.min(mainIndex, images.length - 1)];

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
      await uploadSpaceImage(spaceId, file);
      onFeedback("Imagen agregada", "success");
      onChange();
    } catch {
      onFeedback("Error al subir la imagen", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (imageId: number) => {
    setBusy(true);
    try {
      await deleteSpaceImage(spaceId, imageId);
      setMainIndex(0);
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

      <ImageFrame filled={!!main} busy={busy}>
        {main ? (
          <Box
            component="img"
            src={main.url}
            alt={`Imagen de ${spaceName}`}
            decoding="async"
            sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        ) : (
          <>
            <ImageRoundedIcon sx={{ fontSize: 32, color: "text.disabled" }} />
            <Typography variant="body2" color="text.secondary">
              Sin imágenes
            </Typography>
          </>
        )}
      </ImageFrame>

      {images.length > 0 && (
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1.5 }}>
          {images.map((image, index) => (
            <Box
              key={image.id}
              sx={{
                position: "relative",
                width: 64,
                height: 64,
                borderRadius: 1.5,
                overflow: "hidden",
                border: "2px solid",
                borderColor: index === mainIndex ? "primary.main" : "divider",
                cursor: "pointer",
                transition: "border-color 150ms ease",
                "&:hover .delete-overlay": { opacity: 1 },
              }}
              onClick={() => setMainIndex(index)}
            >
              <Box
                component="img"
                src={image.thumbnailUrl}
                alt={`Miniatura ${index + 1} de ${spaceName}`}
                width={64}
                height={64}
                loading="lazy"
                decoding="async"
                onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                  if (e.currentTarget.src !== image.url) e.currentTarget.src = image.url;
                }}
                sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
              <Box
                className="delete-overlay"
                sx={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  opacity: 0,
                  transition: "opacity 150ms ease",
                }}
              >
                <Tooltip title="Eliminar imagen">
                  <IconButton
                    size="small"
                    variant="overlay"
                    aria-label={`Eliminar imagen ${index + 1}`}
                    disabled={busy}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(image.id);
                    }}
                    sx={{ p: 0.25 }}
                  >
                    <DeleteRoundedIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      <Button
        variant="outlined"
        startIcon={<AddPhotoAlternateRoundedIcon />}
        disabled={busy || atLimit}
        onClick={() => inputRef.current?.click()}
        sx={{ mt: 1.5 }}
      >
        Agregar imagen
      </Button>

      <Typography variant="metaText" sx={{ mt: 0.75, display: "block" }}>
        {atLimit
          ? `Alcanzaste el máximo de ${MAX_SPACE_IMAGES} imágenes.`
          : `${images.length} de ${MAX_SPACE_IMAGES} · JPG, PNG o WEBP hasta 5 MB.`}
      </Typography>
    </Box>
  );
}
