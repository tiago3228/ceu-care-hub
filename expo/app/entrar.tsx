import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { entrar, ErroDeEntrada } from "@/lib/conta";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function EntrarScreen() {
  const insets = useSafeAreaInsets();
  const cores = useThemeColors();
  const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const campoSenha = useRef<TextInputInstance>(null);

  async function enviar() {
    if (entrando) return;
    if (!login.trim() || !senha) {
      setErro("Informe o usuário e a senha.");
      return;
    }
    setErro(null);
    setEntrando(true);
    try {
      // Com a sessão criada, o aplicativo troca sozinho esta tela pela tela inicial.
      await entrar(login, senha);
    } catch (falha) {
      setErro(
        falha instanceof ErroDeEntrada ? falha.message : "Não foi possível entrar. Confira a internet e tente de novo.",
      );
      setEntrando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      className="bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          ...readable,
          flexGrow: 1,
          justifyContent: "center",
          paddingTop: insets.top + 32,
          paddingBottom: insets.bottom + 32,
        }}
      >
        <View className="px-margin">
          <View className="h-[96px] w-[132px] items-center justify-center self-start rounded-card bg-white">
            <Image
              source={require("../assets/logo-ceu.png")}
              style={{ width: 112, height: 79 }}
              contentFit="contain"
              accessibilityLabel="CEU Diagnósticos"
            />
          </View>

          <Text className="mt-group text-[34px] font-bold leading-[40px] text-foreground">Gestão de Sistemas</Text>
          <Text className="mt-stack text-[17px] leading-[22px] text-muted-foreground">
            Entre com a mesma conta que você usa no sistema da clínica.
          </Text>

          <View className="mt-group gap-item">
            <Input
              value={login}
              onChangeText={setLogin}
              placeholder="Usuário ou e-mail"
              accessibilityLabel="Usuário ou e-mail"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="username"
              autoComplete="username"
              returnKeyType="next"
              onSubmitEditing={() => campoSenha.current?.focus()}
              submitBehavior="submit"
            />
            <View>
              <Input
                ref={campoSenha}
                value={senha}
                onChangeText={setSenha}
                placeholder="Senha"
                accessibilityLabel="Senha"
                secureTextEntry={!senhaVisivel}
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="password"
                autoComplete="current-password"
                className="pr-[52px]"
                returnKeyType="go"
                onSubmitEditing={enviar}
              />
              <Pressable
                onPress={() => setSenhaVisivel((visivel) => !visivel)}
                accessibilityRole="button"
                accessibilityLabel={senhaVisivel ? "Ocultar senha" : "Mostrar senha"}
                className="absolute bottom-0 right-0 top-0 min-h-[44px] w-[48px] items-center justify-center active:opacity-60"
              >
                <SymbolView
                  {...symbolProps(senhaVisivel ? "eye.slash" : "eye")}
                  size={20}
                  tintColor={cores.mutedForeground}
                />
              </Pressable>
            </View>
          </View>

          {erro ? (
            <Text accessibilityLiveRegion="polite" className="mt-item text-[15px] leading-[20px] text-destructive">
              {erro}
            </Text>
          ) : undefined}

          <Button
            className={entrando ? "mt-group opacity-60" : "mt-group"}
            disabled={entrando}
            accessibilityState={{ disabled: entrando, busy: entrando }}
            onPress={enviar}
          >
            {entrando ? "Entrando…" : "Entrar"}
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
