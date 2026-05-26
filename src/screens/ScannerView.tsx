import * as React from 'react';
import {
  Text, View, StyleSheet, Button,
  Alert, Dimensions
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

import translate from '../services/translate';
import { _retrieveData, _storeData } from '../services/storages';
import Question from '../components/Question';
import { NavigationParams, NavigationScreenProp, NavigationState } from 'react-navigation';
export interface Props {navigation: NavigationScreenProp<NavigationState, NavigationParams>;}
export default class Scanner extends React.Component<Props> {
  translate = new translate();
  state = {
    hasCameraPermission: null,
    IsScaned: false
  };
  constructor(props) {
    super(props);
    
  }

  async componentDidMount() {
    this.translate = await this.translate.loadLang();
    let language = await _retrieveData('culture', 1);
    this.setState({ language: language });
  }
  render() {
    const { hasCameraPermission, IsScaned } = this.state;
    const [permission, requestPermission] = useCameraPermissions();
    const { height, width } = Dimensions.get('window');
    const maskRowHeight = Math.round((height ) / 20);
    const maskColWidth = (width ) / 2;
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
    return (
      <View
        style={{
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'flex-end',
        }}>
        <CameraView
          onBarcodeScanned={IsScaned ? undefined : this.handleBarCodeScanned}
          style={StyleSheet.absoluteFillObject}
        />
        {IsScaned && (
          <Button title={'Tap to Scan Again'} onPress={() => this.setState({ IsScaned: false })} />
        )}
      </View>
    );
  }
  handleBarCodeScanned = (data) => {
    try {
        let endpoint = data.data;
        endpoint = endpoint.replace("/api/", "").replace("/api", "");
        _storeData('APP@BACKEND_ENDPOINT', JSON.stringify(endpoint), () => {
          this.props.navigation.navigate('Settings');
        });
      }
      catch (ex) {
        Question.alert('System Error',ex,[
          {
            text: "Ok", onPress: () => {
              this.setState({ IsScaned: true })
            }
          }
        ],
        );
      }
  };
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  cameraView: {
    flex: 1,
    justifyContent: 'flex-start',
  },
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
});