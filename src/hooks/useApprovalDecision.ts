import { approveApproval, getApproval, rejectApproval } from "../services/approvalEndpoints";
import { approvalIncomeNotice, approvedPayment, refundNotice } from "../utils/reservationPayment";
import { useConfirmModal } from "./useConfirmModal";
import { useSnackbar } from "./useSnackbar";

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export function useApprovalDecision(onDecided: () => void) {
  const snackbar = useSnackbar();
  const confirmModal = useConfirmModal(snackbar.show);

  const decide = async (approvalId: number, user: string, timeLabel: string) => {
    let payment;
    try {
      payment = approvedPayment((await getApproval(approvalId)).payment);
    } catch {
      snackbar.show("No se pudo cargar la solicitud. Intentá nuevamente en unos minutos.", "error");
      return;
    }

    confirmModal.open({
      title: "Decidir solicitud",
      description: [
        `${user} pidió reservar de ${timeLabel}. Aprobala, o rechazala con el botón de abajo.`,
        ...(payment
          ? [`Si la aprobás, ${lowerFirst(approvalIncomeNotice(payment))}`, `Si la rechazás, ${lowerFirst(refundNotice(payment))}`]
          : []),
      ].join(" "),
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
  };

  return { decide, snackbar, confirmModal };
}
