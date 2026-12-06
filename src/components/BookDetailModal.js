import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { openPdfFile } from "../services/fileStorage";
import { getReadingProgress, getStatusLabel } from "../utils/bookHelpers";
import BookCover from "./BookCover";

/**
 * Modal de detalhes do livro: leitura do PDF, atualização da última página lida,
 * edição e exclusão.
 */
export default function BookDetailModal({
  visible,
  book,
  onClose,
  onEdit,
  onSaveProgress,
  onDelete,
}) {
  const insets = useSafeAreaInsets();
  const [pageInput, setPageInput] = useState(() =>
    String(book?.currentPage || 0)
  );
  const [busy, setBusy] = useState(false);

  if (!book) {
    return null;
  }

  const hasTotalPages = book.totalPages > 0;
  const progress = getReadingProgress(book.currentPage, book.totalPages);
  const statusLabel = getStatusLabel(book);

  async function handleOpenPdf() {
    try {
      await openPdfFile(book.pdfUri, book.title);
    } catch (err) {
      Alert.alert(
        "Não foi possível abrir o PDF",
        err.message || "Verifique se há um leitor de PDF disponível no aparelho."
      );
    }
  }

  async function handleUpdatePage(nextPage, explicitStatus) {
    const safePage = Math.max(0, Number(nextPage) || 0);
    setBusy(true);
    try {
      const updated = await onSaveProgress(book.id, {
        currentPage: safePage,
        status: explicitStatus,
      });
      setPageInput(String(updated.currentPage));
    } catch (err) {
      Alert.alert("Erro ao salvar progresso", err.message || "Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  function handleSaveTypedPage() {
    const parsed = parseInt(pageInput, 10);
    const nextPage = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    const nextStatus = nextPage === 0 ? "unread" : "reading";
    handleUpdatePage(nextPage, nextStatus);
  }

  function handleToggleCompleted() {
    if (book.status === "completed") {
      handleUpdatePage(
        book.totalPages > 0 ? Math.max(0, book.totalPages - 1) : book.currentPage,
        book.currentPage > 0 ? "reading" : "unread"
      );
      return;
    }

    const targetPage = book.totalPages > 0 ? book.totalPages : book.currentPage;
    handleUpdatePage(targetPage, "completed");
  }

  function handleConfirmDelete() {
    Alert.alert(
      "Excluir livro",
      `Deseja remover "${book.title}" e o arquivo PDF salvo no aplicativo?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            setBusy(true);
            try {
              await onDelete(book);
              onClose();
            } catch (err) {
              Alert.alert(
                "Erro ao excluir",
                err.message || "Não foi possível remover o livro."
              );
            } finally {
              setBusy(false);
            }
          },
        },
      ]
    );
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ paddingTop: insets.top }}
        className="flex-1 bg-paper"
      >
        {/* Cabeçalho */}
        <View className="px-5 py-3.5 border-b border-border flex-row items-center justify-between">
          <Pressable onPress={onClose} hitSlop={8} className="py-1">
            <Text className="text-sm font-medium text-secondary">Fechar</Text>
          </Pressable>

          <Text className="text-base font-semibold text-ink">
            Detalhes do livro
          </Text>

          <Pressable
            onPress={() => onEdit(book)}
            hitSlop={8}
            className="py-1"
          >
            <Text className="text-sm font-semibold text-accent">Editar</Text>
          </Pressable>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 22,
            paddingBottom: insets.bottom + 36,
          }}
        >
          {/* Capa e metadados principais */}
          <View className="flex-row items-start mb-6">
            <View className="w-[126px]">
              <BookCover
                title={book.title}
                author={book.author || "Sem autor"}
                coverUri={book.coverUri}
                coverTheme={book.coverTheme}
              />
            </View>

            <View className="flex-1 ml-4">
              <View className="self-start px-2.5 py-1 rounded-full bg-accent-soft mb-2">
                <Text className="text-[11px] font-semibold text-accent uppercase tracking-wider">
                  {book.genre || "Geral"}
                </Text>
              </View>

              <Text className="text-xl font-bold text-ink leading-6">
                {book.title}
              </Text>

              <Text className="text-sm text-secondary mt-1">
                {book.author || "Autor não informado"}
              </Text>

              <Text className="text-xs text-muted mt-3">
                Status: {statusLabel}
              </Text>

              {book.pdfName ? (
                <Text numberOfLines={1} className="text-xs text-muted mt-1">
                  Arquivo: {book.pdfName}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Ação principal: abrir PDF */}
          <Pressable
            onPress={handleOpenPdf}
            className="bg-accent rounded-xl h-12 flex-row items-center justify-center mb-6 active:opacity-85"
          >
            <Feather name="book-open" size={18} color="#FAF8F5" />
            <Text className="text-paper text-[15px] font-semibold ml-2">
              Abrir PDF para leitura
            </Text>
          </Pressable>

          {/* Progresso e última página lida */}
          <View className="bg-surface border border-border rounded-xl p-4 mb-6">
            <View className="flex-row items-baseline justify-between mb-2">
              <Text className="text-sm font-semibold text-ink">
                Progresso de leitura
              </Text>
              <Text className="text-xs text-secondary">
                {hasTotalPages
                  ? `Pág. ${book.currentPage} de ${book.totalPages} (${progress}%)`
                  : `Página atual: ${book.currentPage}`}
              </Text>
            </View>

            {hasTotalPages ? (
              <View className="h-2 w-full bg-card rounded-full overflow-hidden mb-4">
                <View
                  style={{ width: `${progress}%` }}
                  className="h-full bg-accent rounded-full"
                />
              </View>
            ) : null}

            <Text className="text-xs text-secondary mb-2">
              Última página lida
            </Text>

            <View className="flex-row items-center gap-2">
              <Pressable
                disabled={busy || book.currentPage <= 0}
                onPress={() => {
                  const next = Math.max(0, (book.currentPage || 0) - 1);
                  handleUpdatePage(next, next === 0 ? "unread" : "reading");
                }}
                className="w-10 h-10 rounded-lg bg-card border border-border items-center justify-center active:opacity-75"
              >
                <Feather name="minus" size={16} color="#1C1917" />
              </Pressable>

              <TextInput
                value={pageInput}
                onChangeText={(text) =>
                  setPageInput(text.replace(/[^0-9]/g, ""))
                }
                keyboardType="number-pad"
                className="flex-1 h-10 bg-card border border-border rounded-lg px-3 text-center text-sm font-semibold text-ink"
              />

              <Pressable
                disabled={busy}
                onPress={() => {
                  const next = (book.currentPage || 0) + 1;
                  handleUpdatePage(next, "reading");
                }}
                className="w-10 h-10 rounded-lg bg-card border border-border items-center justify-center active:opacity-75"
              >
                <Feather name="plus" size={16} color="#1C1917" />
              </Pressable>

              <Pressable
                disabled={busy}
                onPress={handleSaveTypedPage}
                className="px-3.5 h-10 rounded-lg bg-accent items-center justify-center active:opacity-85"
              >
                <Text className="text-xs font-semibold text-paper">Salvar</Text>
              </Pressable>
            </View>

            <Pressable
              disabled={busy}
              onPress={handleToggleCompleted}
              className="mt-3 py-2.5 rounded-lg bg-card border border-border flex-row items-center justify-center active:opacity-80"
            >
              <Feather
                name={book.status === "completed" ? "rotate-ccw" : "check"}
                size={15}
                color="#46644D"
              />
              <Text className="text-xs font-semibold text-accent ml-1.5">
                {book.status === "completed"
                  ? "Retomar leitura"
                  : "Marcar como concluído"}
              </Text>
            </Pressable>
          </View>

          {/* Descrição */}
          {book.description ? (
            <View className="mb-6">
              <Text className="text-xs font-semibold text-secondary uppercase tracking-wider mb-1.5">
                Sobre o livro
              </Text>
              <Text className="text-sm text-ink leading-5">
                {book.description}
              </Text>
            </View>
          ) : null}

          {/* Excluir */}
          <Pressable
            disabled={busy}
            onPress={handleConfirmDelete}
            className="py-3 rounded-xl border border-red-200 bg-red-50 flex-row items-center justify-center active:opacity-80"
          >
            <Feather name="trash-2" size={16} color="#991B1B" />
            <Text className="text-xs font-semibold text-red-800 ml-2">
              Excluir livro da biblioteca
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
