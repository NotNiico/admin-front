import { useState } from "react";
import { IconButton, Menu, MenuItem, Tooltip } from "@mui/material";
import MoreHorizRoundedIcon from "@mui/icons-material/MoreHorizRounded";

export interface RowAction {
  label: string;
  onClick: () => void;
  danger?: boolean;
}

interface RowActionsMenuProps {
  actions: RowAction[];
  label?: string;
}

export default function RowActionsMenu({ actions, label = "Más acciones" }: RowActionsMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  if (actions.length === 0) return null;

  return (
    <>
      <Tooltip title={label}>
        <IconButton
          size="small"
          variant="soft"
          aria-label={label}
          aria-haspopup="menu"
          onClick={(e) => setAnchor(e.currentTarget)}
        >
          <MoreHorizRoundedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Menu
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {actions.map((action) => (
          <MenuItem
            key={action.label}
            onClick={() => {
              setAnchor(null);
              action.onClick();
            }}
            sx={action.danger ? { color: "error.main" } : undefined}
          >
            {action.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
