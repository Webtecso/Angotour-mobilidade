import React from 'react';
import { Alert } from 'react-native';
import ModeSwitch from './ModeSwitch';
import { useAppMode } from '../../contexts/AppModeContext';

/** Botao Turismo <-> Mobilidade do ecra inicial. Turismo ainda nao existe nesta app: avisa e mantem a Mobilidade. */
export default function HomeModeSwitch() {
  const { mode, setMode } = useAppMode();
  return (
    <ModeSwitch
      mode={mode}
      logo={require('../../../assets/images/logo-angotour-marca.png')}
      onChange={(next) => {
        if (next === 'turismo') {
          Alert.alert('Angotour Turismo', 'A experiencia de Turismo chega em breve. Por agora continuas na Mobilidade.');
          return;
        }
        setMode(next);
      }}
    />
  );
}