import React, { Component } from 'react';
import { StyleSheet, View, Dimensions, TextInput, TouchableOpacity, TouchableWithoutFeedback, Text, Keyboard, KeyboardAvoidingView } from 'react-native';
import Constants from 'expo-constants';
import { Icon, Button } from 'react-native-elements';
import { AntDesign, } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { _retrieveData, _storeData } from '../services/storages';
import Question from './Question';
import translate from '../services/translate';
import { H3_FONT_SIZE, H1_FONT_SIZE } from '../config/constants';
const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;
const Bordy = { width: SCREEN_WIDTH > SCREEN_HEIGHT ? SCREEN_WIDTH : SCREEN_HEIGHT, height: SCREEN_HEIGHT < SCREEN_WIDTH ? SCREEN_HEIGHT : SCREEN_WIDTH };
export class ScannerQRVip extends Component {
  props: any;
  Search = null;
  txtQuantity = null;
  txtBarCode = null;
  treeView = null;
  state = {

    scanned: false,
    Quantity: 1,
    BarCodeString: '',
    IsHaveCamera: false,
    isViewCamera: false,
  };
  translate = new translate();
  constructor(props) {
    super(props);
  }
  async componentDidMount() {
    this.translate = await this.translate.loadLang();
    let language = await _retrieveData('culture', 1);

    this.setState({ language: language, isViewCamera: true });
  }
  handleBarCodeScannedVip = (data) => {
    const { onSelect } = this.props;
    try {
      if (data.data != null && data.data != '') {
        this.setState({ isViewCamera: false });
        onSelect(data.data);
      }
    }
    catch (ex) {
      Question.alert('System Error', ex, [
        {
          text: "Ok", onPress: () => {
            this.setState({ IsScanedVip: false })
            return;
          }
        }
      ],
      );
    }
  }
  render() {
    const { hasCameraPermission, IsScanedVip, isViewCamera } = this.state;
    const { height, width } = Dimensions.get('window');
    const maskRowHeight = Math.round((height - 300) / 20);
    const maskColWidth = (width - 300) / 2;
    const [permission, requestPermission] = useCameraPermissions();
    if (!permission) {
      // Camera permissions are still loading.
      return <View />;
    }

    if (!permission.granted) {
      return (
        <View style={styles.container}>
          <Text >We need your permission to show the camera</Text>
          <Button onPress={requestPermission} title="grant permission" />
        </View>
      );
    }
    if (hasCameraPermission === null) {
      return <Text style={{ paddingTop: Constants.statusBarHeight, textAlign: 'center' }}>Requesting for camera permission</Text>;
    }
    if (hasCameraPermission === false) {
      return <Text style={{ paddingTop: Constants.statusBarHeight, textAlign: 'center' }}>No access to camera</Text>;
    }
    return (
      <View style={{ backgroundColor: "black", height: '100%', width: '100%', position: 'absolute', bottom: 0, right: 0, }}>
        {isViewCamera ?
          <View style={{ flex: 1, }}>
            <View style={{
              position: 'absolute', right: 12, top: 5, backgroundColor: "transpanent", zIndex: 10,
              flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'flex-end',
            }}>
              <TouchableOpacity style={{ justifyContent: 'flex-end', alignItems: 'flex-end', paddingTop: 5 }}
                onPress={() => this.props.onCancel()} >
                <AntDesign name='close' size={Bordy.width * 0.08} color='#FFFFFF' ></AntDesign>
              </TouchableOpacity>
            </View>
            <View style={{
              width: "100%", position: 'absolute', bottom: 25, backgroundColor: "transpanent", zIndex: 10,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Text style={{ backgroundColor: 'black', textAlign: 'center', fontSize: H1_FONT_SIZE, color: '#FFFFFF', paddingHorizontal: 10 }}>{this.translate.Get("Di chuyển camera đến vùng có mã QR để quét")}</Text>
            </View>
            <CameraView
              onBarcodeScanned={IsScanedVip ? undefined : this.handleBarCodeScannedVip}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.maskOutter}>
              <View style={[{ flex: maskRowHeight }, styles.maskRow, styles.maskFrame]} />
              <View style={[{ flex: 30 }, styles.maskCenter]}>
                <View style={[{ width: maskColWidth }, styles.maskFrame]} />
                <View style={styles.maskInner} />
                <View style={[{ width: maskColWidth }, styles.maskFrame]} />
              </View>
              <View style={[{ flex: maskRowHeight }, styles.maskRow, styles.maskFrame]} />
            </View>
            {IsScanedVip && (
              <Button title={'Tap to Scan Again'} onPress={() => this.setState({ IsScanedVip: false })} />
            )}
          </View>
          : null}
      </View>
    );
  }

}

const opacity = 'rgba(0, 0, 0, .6)';
const styles = StyleSheet.create({
  maskOutter: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  maskInner: {
    width: 300,
    backgroundColor: 'transparent',
    borderColor: 'white',
    borderWidth: 1,
  },
  maskFrame: {
    backgroundColor: 'rgba(1,1,1,0.6)',
  },
  maskRow: {
    width: '100%',
  },
  maskCenter: { flexDirection: 'row' },
  container: {
    flex: 1,
    flexDirection: 'column'
  },
});