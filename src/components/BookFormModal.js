import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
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
import { COVER_THEMES, SUGGESTED_GENRES } from "../constants/themes";
import {
  pickCoverImage,
  pickPdfDocument,
  suggestTitleFromFileName,
} from "../services/fileStorage";
import BookCover from "./BookCover";

/**
 * Modal de criação (importação de PDF) e edição de metadados de um livro.
 */
export default function BookFormModal({
  visible,
  bookToEdit = null,
  onClose,
  onSubmit,
}) {
  const insets = useSafeAreaInsets();
  const isEditing = Boolean(bookToEdit);

  const [pickedPdf, setPickedPdf] = useState(() =>
    bookToEdit
      ? {
          uri: bookToEdit.pdfUri,
          name: bookToEdit.pdfName || "documento.pdf",
        }
      : null
  );
  const [title, setTitle] = useState(() => bookToEdit?.title || "");
  const [author, setAuthor] = useState(() => bookToEdit?.author || "");
  const [genre, setGenre] = useState(() => bookToEdit?.genre || "Geral");
  const [totalPages, setTotalPages] = useState(() =>
    bookToEdit?.totalPages > 0 ? String(bookToEdit.totalPages) : ""
  );
  const [description, setDescription] = useState(
    () => bookToEdit?.description || ""
  );
  const [coverTheme, setCoverTheme] = useState(
    () => bookToEdit?.coverTheme || "forest"
  );
  const [coverUri, setCoverUri] = useState(() => bookToEdit?.coverUri || null);
  const [coverMimeType, setCoverMimeType] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handlePickPdf() {
    try {
      const asset = await pickPdfDocument();
      if (!asset) {
        return;
      }

      setPickedPdf(asset);
      if (!title.trim()) {
        setTitle(suggestTitleFromFileName(asset.name));
      }
    } catch {
      Alert.alert(
        "Erro ao selecionar PDF",
        "Não foi possível acessar o arquivo selecionado."
      );
    }
  }

  async function handlePickCover() {
    try {
      const image = await pickCoverImage();
      if (!image) {
        return;
      }
      setCoverUri(image.uri);
      setCoverMimeType(image.mimeType || "");
      setRemoveCover(false);
    } catch {
      Alert.alert(
        "Erro ao selecionar capa",
        "Não foi possível acessar a galeria de imagens."
      );
    }
  }

  function handleRemoveCover() {
    setCoverUri(null);
    setCoverMimeType("");
    setRemoveCover(true);
  }

  async function handleSave() {
    if (!isEditing && !pickedPdf?.uri) {
      Alert.alert(
        "Selecione um PDF",
        "Escolha um arquivo PDF do seu aparelho para adicionar à biblioteca."
      );
      return;
    }

    if (!title.trim()) {
      Alert.alert("Informe o título", "Digite um título para o livro.");
      return;
    }

    const parsedTotalPages = parseInt(totalPages, 10);
    const safeTotalPages =
      Number.isFinite(parsedTotalPages) && parsedTotalPages > 0
        ? parsedTotalPages
        : 0;

    setSaving(true);
    try {
      await onSubmit(
        {
          pickedPdf,
          title,
          author,
          genre,
          description,
          coverTheme,
          pickedCoverUri: coverUri,
          pickedCoverMimeType: coverMimeType,
          removeCover,
          totalPages: safeTotalPages,
        },
        bookToEdit
      );
      onClose();
    } catch (err) {
      Alert.alert(
        "Não foi possível salvar",
        err.message || "Tente novamente."
      );
    } finally {
      setSaving(false);
    }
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
        {/* Cabeçalho do modal */}
        <View className="px-5 py-3.5 border-b border-border flex-row items-center justify-between">
          <Pressable
            onPress={onClose}
            disabled={saving}
            hitSlop={8}
            className="py-1"
          >
            <Text className="text-sm font-medium text-secondary">Cancelar</Text>
          </Pressable>

          <Text className="text-base font-semibold text-ink">
            {isEditing ? "Editar livro" : "Adicionar livro"}
          </Text>

          <Pressable
            onPress={handleSave}
            disabled={saving}
            hitSlop={8}
            className="py-1"
          >
            {saving ? (
              <ActivityIndicator size="small" color="#46644D" />
            ) : (
              <Text className="text-sm font-semibold text-accent">Salvar</Text>
            )}
          </Pressable>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: insets.bottom + 36,
          }}
        >
          {/* Seletor de arquivo PDF */}
          <Text className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2">
            Arquivo PDF
          </Text>

          {isEditing ? (
            <View className="bg-surface border border-border rounded-xl px-4 py-3 flex-row items-center mb-6">
              <Feather name="file-text" size={18} color="#46644D" />
              <Text
                numberOfLines={1}
                className="flex-1 ml-2.5 text-sm text-ink"
              >
                {pickedPdf?.name || "PDF salvo no aparelho"}
              </Text>
            </View>
          ) : (
            <Pressable
              onPress={handlePickPdf}
              className="bg-surface border border-accent/40 rounded-xl px-4 py-3.5 flex-row items-center justify-between mb-6 active:opacity-80"
            >
              <View className="flex-row items-center flex-1 mr-3">
                <View className="w-9 h-9 rounded-lg bg-accent-soft items-center justify-center">
                  <Feather name="file-plus" size={18} color="#46644D" />
                </View>
                <View className="ml-3 flex-1">
                  <Text
                    numberOfLines={1}
                    className="text-sm font-semibold text-ink"
                  >
                    {pickedPdf ? pickedPdf.name : "Selecionar arquivo PDF"}
                  </Text>
                  <Text className="text-xs text-secondary mt-0.5">
                    {pickedPdf
                      ? "Toque para trocar o PDF"
                      : "Importar do armazenamento do celular"}
                  </Text>
                </View>
              </View>
              <Feather name="chevron-right" size={18} color="#6B655E" />
            </Pressable>
          )}

          {/* Prévia e personalização da capa */}
          <Text className="text-xs font-semibold text-secondary uppercase tracking-wider mb-3">
            Capa do livro
          </Text>

          <View className="flex-row items-start mb-6">
            <View className="w-[104px]">
              <BookCover
                title={title.trim() || "Título do livro"}
                author={author.trim() || "Autor"}
                coverUri={coverUri}
                coverTheme={coverTheme}
                compact
              />
            </View>

            <View className="flex-1 ml-4">
              <Pressable
                onPress={handlePickCover}
                className="bg-surface border border-border rounded-xl px-3.5 py-2.5 flex-row items-center justify-center active:opacity-80"
              >
                <Feather name="image" size={16} color="#46644D" />
                <Text className="text-xs font-semibold text-ink ml-2">
                  {coverUri ? "Trocar imagem" : "Escolher imagem"}
                </Text>
              </Pressable>

              {coverUri ? (
                <Pressable
                  onPress={handleRemoveCover}
                  className="mt-2 py-2 items-center"
                >
                  <Text className="text-xs font-medium text-secondary">
                    Usar capa tipográfica
                  </Text>
                </Pressable>
              ) : (
                <View className="mt-3">
                  <Text className="text-xs text-secondary mb-2">
                    Cor da capa padrão
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {Object.entries(COVER_THEMES).map(([key, theme]) => {
                      const selected = coverTheme === key;
                      return (
                        <Pressable
                          key={key}
                          onPress={() => setCoverTheme(key)}
                          accessibilityLabel={theme.label}
                          style={{ backgroundColor: theme.bg }}
                          className={
                            selected
                              ? "w-7 h-7 rounded-full border-2 border-ink"
                              : "w-7 h-7 rounded-full border border-black/15"
                          }
                        />
                      );
                    })}
                  </View>
                </View>
              )}
            </View>
          </View>

          {/* Campos de metadados */}
          <View className="gap-4">
            <View>
              <Text className="text-xs font-semibold text-secondary uppercase tracking-wider mb-1.5">
                Título *
              </Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Ex.: Memórias Póstumas"
                placeholderTextColor="#9C958D"
                className="bg-surface border border-border rounded-xl px-3.5 h-11 text-[15px] text-ink"
              />
            </View>

            <View>
              <Text className="text-xs font-semibold text-secondary uppercase tracking-wider mb-1.5">
                Autor
              </Text>
              <TextInput
                value={author}
                onChangeText={setAuthor}
                placeholder="Ex.: Machado de Assis"
                placeholderTextColor="#9C958D"
                className="bg-surface border border-border rounded-xl px-3.5 h-11 text-[15px] text-ink"
              />
            </View>

            <View>
              <Text className="text-xs font-semibold text-secondary uppercase tracking-wider mb-1.5">
                Categoria / Gênero
              </Text>
              <TextInput
                value={genre}
                onChangeText={setGenre}
                placeholder="Ex.: Ficção"
                placeholderTextColor="#9C958D"
                className="bg-surface border border-border rounded-xl px-3.5 h-11 text-[15px] text-ink mb-2"
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6 }}
              >
                {SUGGESTED_GENRES.map((item) => {
                  const active = genre.trim().toLowerCase() === item.toLowerCase();
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setGenre(item)}
                      className={
                        active
                          ? "px-3 py-1 rounded-full bg-accent border border-accent"
                          : "px-3 py-1 rounded-full bg-surface border border-border"
                      }
                    >
                      <Text
                        className={
                          active
                            ? "text-xs font-medium text-paper"
                            : "text-xs text-secondary"
                        }
                      >
                        {item}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View>
              <Text className="text-xs font-semibold text-secondary uppercase tracking-wider mb-1.5">
                Total de páginas (opcional)
              </Text>
              <TextInput
                value={totalPages}
                onChangeText={(text) =>
                  setTotalPages(text.replace(/[^0-9]/g, ""))
                }
                keyboardType="number-pad"
                placeholder="Ex.: 240"
                placeholderTextColor="#9C958D"
                className="bg-surface border border-border rounded-xl px-3.5 h-11 text-[15px] text-ink"
              />
            </View>

            <View>
              <Text className="text-xs font-semibold text-secondary uppercase tracking-wider mb-1.5">
                Descrição / Notas
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Breve resumo ou observações pessoais sobre este livro"
                placeholderTextColor="#9C958D"
                multiline
                textAlignVertical="top"
                className="bg-surface border border-border rounded-xl px-3.5 py-3 min-h-[96px] text-[15px] text-ink"
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
