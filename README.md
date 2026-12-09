# Habbi

App mobile para rastrear hábitos, offline-first, feito com React Native e Expo.

- [Requisitos](docs/requisitos.md)
- [Plano de desenvolvimento e progresso](docs/plano.md)

## Estrutura

```
apps/mobile/   app Expo (rotas em src/app)
docs/          requisitos e plano
```

## Requisitos de ambiente (Windows, Android)

- Node.js LTS e pnpm
- Android Studio, com Android SDK 37 e um emulador
- `ANDROID_HOME` e `JAVA_HOME` configurados. A documentação do Expo pede o JDK 17
- CMake 4.1.2, instalado pelo SDK Manager, para obter o Ninja novo (veja abaixo)

iOS não pode ser compilado no Windows.

### Caminhos longos

Sem os três ajustes abaixo, o build C++ falha com `Filename longer than 260 characters` ou `build.ninja still dirty after 100 tries`.

1. Clone em um caminho curto, como `C:\dev\habbi`.
2. Habilite o suporte a caminhos longos no Windows (`LongPathsEnabled`).
3. Use o Ninja 1.12 ou superior. O build usa o CMake 3.22.1, que vem com o Ninja 1.10.2. Substitua o executável, guardando o antigo:

```powershell
$cmake = "$env:LOCALAPPDATA\Android\Sdk\cmake"
Copy-Item "$cmake\3.22.1\bin\ninja.exe" "$cmake\3.22.1\bin\ninja.exe.bak"
Copy-Item "$cmake\4.1.2\bin\ninja.exe" "$cmake\3.22.1\bin\ninja.exe" -Force
```

O `nodeLinker: hoisted` no `pnpm-workspace.yaml` também existe por esse motivo.

## Como rodar

O app usa development build, não o Expo Go.

```bash
pnpm install
cd apps/mobile
pnpm expo run:android
```

O primeiro build demora alguns minutos. Depois:

| Mudou o quê | Comando |
|---|---|
| Só JS/TS | `pnpm expo start` e tecle `a` |
| Biblioteca nativa, plugin ou `app.json` | `pnpm expo prebuild --clean --platform android` e `pnpm expo run:android` |

A pasta `apps/mobile/android` é gerada pelo prebuild. Não versione nem edite à mão.
