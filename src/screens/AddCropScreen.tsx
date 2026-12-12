import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Check, ChevronDown } from 'lucide-react-native';
import { AppButton, AppCard, AppHeader, AppInput } from '../components/ui';
import { useApp } from '../context/AppContext';
import { cropCategories } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AddCrop'>;

const units = ['kg', 'quintal', 'ton'];

export default function AddCropScreen({ navigation }: Props) {
  const { t } = useApp();
  const [cropName, setCropName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState('');
  const [unit, setUnit] = useState('kg');
  const [pickerType, setPickerType] = useState<'category' | 'unit' | null>(null);

  const handleContinue = () => {
    navigation.navigate('CropImageUpload', {
      cropName,
      quantity,
      category,
      unit,
    });
  };

  const options = pickerType === 'category' ? cropCategories : units;
  const currentValue = pickerType === 'category' ? category : unit;

  return (
    <View style={styles.container}>
      <AppHeader title={t('addCrop')} onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <AppCard style={styles.card} elevation="md">
          <AppInput
            label={t('cropName')}
            placeholder="Enter crop name"
            value={cropName}
            onChangeText={setCropName}
          />

          <View>
            <Text style={styles.label}>{t('cropCategory')}</Text>
            <TouchableOpacity
              onPress={() => setPickerType('category')}
              style={styles.selectBox}
              activeOpacity={0.8}
            >
              <Text style={category ? styles.selectVal : styles.selectPlaceholder}>
                {category || 'Select category'}
              </Text>
              <ChevronDown size={18} color={colors.gray500} />
            </TouchableOpacity>
          </View>

          <View style={styles.row}>
            <View style={styles.col}>
              <AppInput
                label={t('quantity')}
                placeholder="Enter quantity"
                keyboardType="numeric"
                value={quantity}
                onChangeText={setQuantity}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t('unit')}</Text>
              <TouchableOpacity
                onPress={() => setPickerType('unit')}
                style={styles.selectBox}
                activeOpacity={0.8}
              >
                <Text style={styles.selectVal}>{unit}</Text>
                <ChevronDown size={18} color={colors.gray500} />
              </TouchableOpacity>
            </View>
          </View>

          <AppButton
            title={t('continue')}
            onPress={handleContinue}
            disabled={!cropName.trim() || !quantity.trim() || !category}
            style={styles.continueBtn}
          />
        </AppCard>
      </ScrollView>

      <Modal
        visible={pickerType !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerType(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setPickerType(null)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <Text style={styles.modalTitle}>
              {pickerType === 'category' ? 'Select Category' : 'Select Unit'}
            </Text>
            <ScrollView style={styles.modalList}>
              {options.map((opt) => {
                const selected = opt === currentValue;
                return (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.modalItem, selected && styles.modalItemSelected]}
                    onPress={() => {
                      if (pickerType === 'category') {
                        setCategory(opt);
                      } else {
                        setUnit(opt);
                      }
                      setPickerType(null);
                    }}
                  >
                    <Text
                      style={[
                        styles.modalItemText,
                        selected && styles.modalItemTextSelected,
                      ]}
                    >
                      {opt}
                    </Text>
                    {selected ? <Check size={18} color={colors.green600} /> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  scroll: {
    padding: 20,
  },
  card: {
    padding: 20,
    gap: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
    marginBottom: 8,
  },
  selectBox: {
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: '#F3F3F5',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectVal: {
    fontSize: 15,
    color: colors.gray900,
  },
  selectPlaceholder: {
    fontSize: 15,
    color: colors.gray400,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  col: {
    flex: 1,
  },
  continueBtn: {
    marginTop: 6,
    paddingVertical: 16,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    padding: 20,
    maxHeight: '60%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 12,
  },
  modalList: {
    flexGrow: 0,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: radii.md,
  },
  modalItemSelected: {
    backgroundColor: colors.green50,
  },
  modalItemText: {
    fontSize: 16,
    color: colors.gray900,
  },
  modalItemTextSelected: {
    fontWeight: '600',
    color: colors.green700,
  },
});
