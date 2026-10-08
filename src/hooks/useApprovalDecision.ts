import { approveApproval, rejectApproval } from "../services/approvalEndpoints";
import { useConfirmModal } from "./useConfirmModal";
import { useSnackbar } from "./useSnackbar";

export function useApprovalDecision(onDecided: () => void) {
  const snackbar = useSnackbar();
  const confirmModal = useConfirmModal(snackbar.show);

  const decide = (approvalId: number, user: string, timeLabel: string) =>
    confirmModal.open({
      title: "Decidir solicitud",
      description: `${user} pidió reservar de ${timeLabel}. Aprobala, o rechazala con el botón de abajo.`,
      confirmLabel: "Aprobar",
      confirmColor: "primary",
      input: { label: "Comentario (opcional)", multiline: true, rows: 2, maxLength: 300 },
      onConfirm: async (comments) => {
        await approveApproval(approvalId, comments);
        onDecided();
      },
      successMessage: "Solicitud aprobada",
      errorMessage: "Error al aprobar la solicitud",
      secondaryAction: {
        label: "Rechazar",
        onAction: async (comments) => {
          await rejectApproval(approvalId, comments);
          onDecided();
        },
        successMessage: "Solicitud rechazada",
        errorMessage: "Error al rechazar la solicitud",
      },
    });

  return { decide, snackbar, confirmModal };
}
