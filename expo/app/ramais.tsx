import { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { listarRamais, type ListarRamaisOutput } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { useCarga } from "@/lib/use-carga";

type Ramal = ListarRamaisOutput["ramais"][number];

const semAcento = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export default function RamaisScreen() {
  const insets = useSafeAreaInsets();
  const [busca, setBusca] = useState("");
  const { dados, erro, recarregar } = useCarga(listarRamais, "os ramais");

  const ramais = useMemo(() => {
    const termo = semAcento(busca.trim());
    const todos = dados?.ramais ?? [];
    if (!termo) return todos;
    return todos.filter((r) =>
      semAcento([r.numero, r.setor, r.responsavel, r.localizacao, r.categoria, r.situacao].filter(Boolean).join(" ")).includes(
        termo,
      ),
    );
  }, [dados, busca]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      className="bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <FlatList
        data={dados ? ramais : []}
        keyExtractor={(r) => String(r.id)}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingTop: 12, paddingBottom: insets.bottom + 32 }}
        ListHeaderComponent={
          <View className="px-margin pb-item">
            <Input
              value={busca}
              onChangeText={setBusca}
              placeholder="Buscar por número, setor ou pessoa"
              accessibilityLabel="Buscar ramais"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
          </View>
        }
        ListEmptyComponent={
          erro && !dados ? (
            <View className="px-margin pt-item">
              <Text className="text-[17px] leading-[22px] text-foreground">{erro}</Text>
              <Button variant="tinted" className="mt-item self-start" onPress={recarregar}>
                Tentar de novo
              </Button>
            </View>
          ) : !dados ? (
            <View className="gap-item px-margin pt-item" accessibilityLabel="Carregando ramais">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <View key={i} className="h-[52px] rounded-control bg-muted" />
              ))}
            </View>
          ) : (
            <View className="px-margin pt-item">
              <Text className="text-[17px] leading-[22px] text-muted-foreground">
                {busca.trim() ? `Nenhum ramal encontrado para “${busca.trim()}”.` : "Nenhum ramal cadastrado."}
              </Text>
            </View>
          )
        }
        renderItem={({ item, index }) => <LinhaRamal ramal={item} ultimo={index === ramais.length - 1} />}
      />
    </KeyboardAvoidingView>
  );
}

function LinhaRamal({ ramal, ultimo }: { ramal: Ramal; ultimo: boolean }) {
  const foraDeUso = ramal.situacao !== "Em uso";
  const detalhe = foraDeUso ? ramal.situacao : ramal.responsavel;
  return (
    <View
      accessible
      accessibilityLabel={`Ramal ${ramal.numero ?? "sem número"}, ${ramal.setor ?? "sem setor"}${detalhe ? `, ${detalhe}` : ""}`}
      className="ml-margin flex-row items-center gap-item pr-margin"
    >
      <View
        className={
          ultimo
            ? "min-h-[60px] flex-1 flex-row items-center gap-item py-stack"
            : "min-h-[60px] flex-1 flex-row items-center gap-item border-b-hairline border-border py-stack"
        }
      >
        <Text
          className="w-[56px] text-[22px] font-semibold leading-[28px] text-foreground"
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {ramal.numero ?? "—"}
        </Text>
        <View className="flex-1">
          <Text className="text-[17px] leading-[22px] text-foreground" numberOfLines={2}>
            {ramal.setor ?? "Sem setor"}
          </Text>
          {detalhe ? (
            <Text className="text-[15px] leading-[20px] text-muted-foreground" numberOfLines={1}>
              {detalhe}
            </Text>
          ) : undefined}
        </View>
      </View>
    </View>
  );
}
