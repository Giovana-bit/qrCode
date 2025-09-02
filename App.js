import React, { useState, useEffect} from "react";
import { Text, View, StyleSheet, Button, Linking, ActivityIndicator } from "react-native";
import { CameraView, Camera } from "expo-camera";
import { MaterialCommunityIcons } from "@expo/vector-icons";

//Componente principal do App
export default function App() {
  //Estados para armazenar permissões da câmera
  const [temPermissao, definirPermissao] = useState(null); 
  //Estado para indicar se um código foi digitalizado
  const [foiDigitalizado, definirFoiDigitalizado] = useState(false);
  //Estado para armazenar o resultado do código digitalizado
  const [dadosCodigo, definirDadosCodigo] = useState(null);

  //Solicita permissão para usar a câmera ao montar o componente
  useEffect(() => {
    const solicitarPermissao = async () => {
      try {
        const { status } = await Camera.requestCameraPermissionsAsync();
        definirPermissao(status === "granted");
      } catch (error) {
        console.error("Erro ao solicitar permissão da câmera:", error);
        definirPermissao(false);
      }
    };

    solicitarPermissao();
  }, []);

  //Função chamada quando um código é digitalizado
  const aoDigitalizar = ({ type ,data }) => {
    definirFoiDigitalizado(true);
    definirDadosCodigo(data);
    console.log(`Código digitalizado do tipo ${type} com dados: ${data}`);
  };

  //Função para abrir o link digitalizado
  const abrirLink = async () => {
    const podeAbrir = await Linking.canOpenURL(dadosCodigo);
    if (podeAbrir) {
      Linking.openURL(dadosCodigo);
    }else {
      alert("O dado digitalizado não é um link válido.");
    }
  };

  //Renderiza condicional baseada na permissãqo da câmera
  if (temPermissao === null) {
    return (
      <View style={estilos.centralizado}>
        <ActivityIndicator size="large" color="#682ba9ff" />
        <Text>Solicitando permissão para usar a câmera...</Text>
      </View>
    );
  }

  if (temPermissao === false) {
    return (
      <View style={estilos.centralizado}>
        <Text> Sem acesso a câmera. Verifique as permissões nas configurações do dispositivo.</Text>
      </View>
    );
  }

  //Renderiza a interface principal do aplicativo
  return (
    <View style={estilos.container}>
      <CameraView 
        onBarcodeScanned={foiDigitalizado ? undefined : aoDigitalizar}
        barcodeScannerSettings={{
          barcodeTypes: ["qr", "pdf417"],
        }}
        style={StyleSheet.absoluteFillObject}
      />
      <MaterialCommunityIcons
      name="qrcode-scan"
      size={100}
      color="#632f74"
      style={estilos.icone}
      />
      <Text style={estilos.textoPrincipal}>Leitor de QR Code </Text>
      {foiDigitalizado && (
        <>
          <Button
          color={"#632f74"}
          title="Digitalizar Novamente"
          onPress={() => 
            definirFoiDigitalizado(false)}
          />
          <View style={estilos.botaoSecundario}>
            <Button
            color={"#632f74"}
            title="Abrir Link: "
            onPress={abrirLink}
            />
          </View>
        </>
      )}
    </View>
  );
}

//Estilos do aplicativo
const estilos = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  centralizado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  icone: {
    marginTop: 20,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#350346",
  },
  botaoSecundario: {
    marginTop: 15,
  },
});