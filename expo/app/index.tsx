import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { listarMenu, obterSessao } from "@/lib/api.gen";
import { sair } from "@/lib/conta";
import { readable } from "@/lib/layout";
import { MODULOS_NO_CELULAR } from "@/lib/modulos";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { useCarga } from "@/lib/use-carga";

async function carregarInicio() {
  const [sessao, menu] = await Promise.all([obterSessao(), listarMenu()]);
  return { sessao, itens: menu.itens };
}

export default function InicioScreen() {
  const insets = useSafeAreaInsets();
  const cores = useThemeColors();
  const router = useRouter();
  const { dados, erro, carregando, recarregar } = useCarga(carregarInicio, "seus módulos");

  const modulos = (dados?.itens ?? []).flatMap((item) => {
    const noCelular = MODULOS_NO_CELULAR[item.destino];
    return noCelular ? [{ ...item, ...noCelular }] : [];
  });
  const primeiroNome = dados?.sessao.nome.trim().split(/\s+/)[0];

  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingTop: 20, paddingBottom: insets.bottom + 32 }}
    >
      <HeaderActions
        actions={[{ icon: "rectangle.portrait.and.arrow.right", label: "Sair", onPress: () => void sair() }]}
      />
      <View className="px-margin">
        {dados ? (
          <>
            <Text className="text-[28px] font-bold leading-[34px] text-foreground">Olá, {primeiroNome}</Text>
            {dados.sessao.setor ? (
              <Text className="mt-inline text-[15px] leading-[20px] text-muted-foreground">{dados.sessao.setor}</Text>
            ) : undefined}
          </>
        ) : (
          <View className="h-[34px] w-[180px] rounded-control bg-muted" />
        )}
      </View>

      {erro && !dados ? (
        <View className="mt-group px-margin">
          <Text className="text-[17px] leading-[22px] text-foreground">{erro}</Text>
          <Button variant="tinted" className="mt-item self-start" onPress={recarregar}>
            Tentar de novo
          </Button>
        </View>
      ) : !dados ? (
        <View className="mt-group gap-item px-margin" accessibilityLabel={carregando ? "Carregando" : undefined}>
          {[0, 1, 2].map((i) => (
            <View key={i} className="h-[56px] rounded-card bg-muted" />
          ))}
        </View>
      ) : !dados.sessao.ativo ? (
        <View className="mt-group px-margin">
          <Text className="text-[17px] leading-[22px] text-foreground">
            Sua conta aguarda a aprovação do administrador.
          </Text>
        </View>
      ) : modulos.length === 0 ? (
        <View className="mt-group px-margin">
          <Text className="text-[17px] leading-[22px] text-foreground">
            Nenhum módulo liberado para a sua conta está disponível no celular ainda.
          </Text>
        </View>
      ) : (
        <View className="mt-group px-margin">
          <View className="overflow-hidden rounded-card bg-card">
            {modulos.map((modulo, i) => (
              <Pressable
                key={modulo.chave}
                accessibilityRole="button"
                accessibilityLabel={modulo.rotulo}
                onPress={() => router.push(modulo.rota)}
                className="min-h-[56px] flex-row items-center gap-item px-inset active:bg-secondary"
              >
                <SymbolView {...symbolProps(modulo.icone)} size={22} tintColor={cores.primary} />
                <View
                  className={
                    i < modulos.length - 1
                      ? "min-h-[56px] flex-1 flex-row items-center border-b-hairline border-border"
                      : "min-h-[56px] flex-1 flex-row items-center"
                  }
                >
                  <Text className="flex-1 text-[17px] leading-[22px] text-foreground">{modulo.rotulo}</Text>
                  <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={cores.mutedForeground} />
                </View>
              </Pressable>
            ))}
          </View>
          <Text className="mt-item text-[13px] leading-[18px] text-muted-foreground">
            Os outros módulos do sistema continuam no computador por enquanto.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
