import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";

export interface DetailRow {
  label: string;
  value: ReactNode;
}

export interface DetailSection {
  title?: string;
  rows: DetailRow[];
}

const isEmpty = (value: ReactNode) =>
  value === null || value === undefined || value === "";

export default function DetailSections({ sections }: { sections: DetailSection[] }) {
  return (
    <>
      {sections.map((section, index) => (
        <Box key={section.title ?? index} sx={{ mb: 3, "&:last-of-type": { mb: 0 } }}>
          {section.title && (
            <Typography
              variant="sectionLabel"
              sx={{ display: "block", mb: 1.5 }}
            >
              {section.title}
            </Typography>
          )}

          <Box
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
              px: 2,
            }}
          >
            {section.rows.map((row, rowIndex) => (
              <Box
                key={row.label}
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 2,
                  py: 1.5,
                  borderBottom:
                    rowIndex === section.rows.length - 1 ? "none" : "1px solid",
                  borderColor: "divider",
                }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ flexShrink: 0 }}
                >
                  {row.label}
                </Typography>
                <Typography
                  variant="body2"
                  component="div"
                  sx={{
                    fontWeight: 500,
                    textAlign: "right",
                    minWidth: 0,
                    wordBreak: "break-word",
                  }}
                >
                  {isEmpty(row.value) ? (
                    <Typography variant="body2" color="text.disabled">
                      —
                    </Typography>
                  ) : (
                    row.value
                  )}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      ))}
    </>
  );
}
