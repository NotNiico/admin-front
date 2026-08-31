import { useRef, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import AddPhotoAlternateRoundedIcon from "@mui/icons-material/AddPhotoAlternateRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import {
  MAX_SPACE_IMAGES,
  deleteSpaceImage,
  uploadSpaceImage,
  type SpaceImageDto,
} from "../services/spaceEndpoints";

const ACCEPTED = "image/jpeg,image/png,image/webp";
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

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

    if (file.size > MAX_SIZE_BYTES) {
      onFeedback("La imagen supera el máximo de 5 MB.", "error");
      return;
    }
    if (!ACCEPTED.split(",").includes(file.type)) {
      onFeedback("Formato no permitido. Usá JPG, PNG o WEBP.", "error");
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
        accept={ACCEPTED}
        onChange={handleFile}
        style={{ display: "none" }}
      />

      {main ? (
        <Box
          sx={{
            position: "relative",
            width: "100%",
            aspectRatio: "16 / 10",
            borderRadius: 2,
            overflow: "hidden",
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "action.hover",
          }}
        >
          <Box
            component="img"
            src={main.url}
            alt={`Imagen de ${spaceName}`}
            sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
          {busy && (
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                bgcolor: "rgba(0,0,0,0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CircularProgress size={28} sx={{ color: "#fff" }} />
            </Box>
          )}
        </Box>
      ) : (
        <Box
          sx={{
            width: "100%",
            aspectRatio: "16 / 10",
            borderRadius: 2,
            border: "1px dashed",
            borderColor: "divider",
            bgcolor: "action.hover",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 1,
          }}
        >
          {busy ? (
            <CircularProgress size={28} />
          ) : (
            <>
              <ImageRoundedIcon sx={{ fontSize: 32, color: "text.disabled" }} />
              <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                Sin imágenes
              </Typography>
            </>
          )}
        </Box>
      )}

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
                src={image.url}
                alt={`Miniatura ${index + 1} de ${spaceName}`}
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
                    aria-label={`Eliminar imagen ${index + 1}`}
                    disabled={busy}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(image.id);
                    }}
                    sx={{
                      bgcolor: "rgba(0,0,0,0.6)",
                      color: "#fff",
                      p: 0.25,
                      "&:hover": { bgcolor: "rgba(220,38,38,0.9)" },
                    }}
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
        size="small"
        variant="outlined"
        startIcon={<AddPhotoAlternateRoundedIcon />}
        disabled={busy || atLimit}
        onClick={() => inputRef.current?.click()}
        sx={{ mt: 1.5, fontSize: 12 }}
      >
        Agregar imagen
      </Button>

      <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.75 }}>
        {atLimit
          ? `Alcanzaste el máximo de ${MAX_SPACE_IMAGES} imágenes.`
          : `${images.length} de ${MAX_SPACE_IMAGES} · JPG, PNG o WEBP hasta 5 MB.`}
      </Typography>
    </Box>
  );
}
