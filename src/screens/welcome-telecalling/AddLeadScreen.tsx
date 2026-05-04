import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
    Modal,
    FlatList,
    Keyboard,
    ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { useAppSelector } from '../../store';
import { welcomeTelecallingApi } from '../../services/api';

const SOURCES = [
    { label: 'Facebook', icon: 'logo-facebook', color: '#1877F2' },
    { label: 'Instagram', icon: 'logo-instagram', color: '#E4405F' },
    { label: 'WhatsApp', icon: 'logo-whatsapp', color: '#25D366' },
    { label: 'TollFree', icon: 'call', color: '#64748B' },
    { label: 'Other', icon: 'apps', color: '#94A3B8' }
];

const ROLES = [
    { label: 'Driver', icon: 'car-sport', color: '#3B82F6' },
    { label: 'Transporter', icon: 'business', color: '#8B5CF6' }
];

const AddLeadScreen = ({ navigation }: { navigation: any }) => {
    const user = useAppSelector((state: any) => state.auth.user);
    const telecallerName = user?.name || 'Telecaller';
    const telecallerId = user?.id || '';

    const [name, setName] = useState('');
    const [mobile, setMobile] = useState('');
    const [source, setSource] = useState('');
    const [role, setRole] = useState('');
    const [chatDateTime, setChatDateTime] = useState(new Date().toISOString().replace('T', ' ').substring(0, 16));
    const [remarks, setRemarks] = useState('');

    const [sourcePickerVisible, setSourcePickerVisible] = useState(false);
    const [rolePickerVisible, setRolePickerVisible] = useState(false);
    const [focusedField, setFocusedField] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!mobile || !source || !role || !chatDateTime) {
            Alert.alert('Missing Fields', 'Please fill all mandatory fields to proceed.');
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                name: name || null,
                mobile,
                source,
                assigned_id: telecallerId,
                remarks: remarks || null,
                chat_date_time: chatDateTime,
                role: role.toLowerCase() // "Driver" -> "driver", "Transporter" -> "transporter"
            };

            console.log('--- CREATE LEAD PAYLOAD ---', payload);

            const response = await welcomeTelecallingApi.leads.createSocialLead(payload);

            console.log('--- CREATE LEAD RESPONSE ---', response);

            if (response.success || (response as any).status) {
                Alert.alert('Success', 'Lead added successfully!', [
                    { text: 'Awesome', onPress: () => navigation.goBack() }
                ]);
            } else {
                Alert.alert('Error', response.message || 'Failed to create lead. Please try again.');
            }
        } catch (error: any) {
            console.error('Create Lead Error:', error);
            Alert.alert('Error', error?.message || 'Something went wrong. Please try again later.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
                <Ionicons name="chevron-back" size={26} color="#0F172A" />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle}>Create New Lead</Text>
                <Text style={styles.headerSubtitle}>Enter applicant details below</Text>
            </View>
        </View>
    );

    const renderInput = (
        label: string,
        value: string,
        onChangeText: (text: string) => void,
        placeholder: string,
        iconName: string,
        mandatory: boolean = false,
        multiline: boolean = false,
        isReadOnly: boolean = false,
        onPress?: () => void
    ) => {
        const isFocused = focusedField === label;
        return (
            <View style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>
                    {label} {mandatory && <Text style={styles.mandatoryStar}>*</Text>}
                </Text>
                <TouchableOpacity
                    activeOpacity={onPress ? 0.7 : 1}
                    onPress={onPress}
                    style={[
                        styles.inputContainer,
                        isFocused && styles.inputContainerFocused,
                        isReadOnly && styles.inputContainerDisabled,
                        multiline && { alignItems: 'flex-start' }
                    ]}
                >
                    <View style={[styles.iconWrapper, multiline && { marginTop: 12 }]}>
                        <Ionicons
                            name={iconName as any}
                            size={18}
                            color={isFocused ? Colors.primary : (isReadOnly ? '#94A3B8' : '#64748B')}
                        />
                    </View>
                    <View pointerEvents={onPress ? "none" : "auto"} style={{ flex: 1 }}>
                        <TextInput
                            style={[
                                styles.input,
                                multiline && styles.textArea,
                                isReadOnly && { color: '#64748B' },
                                onPress && { color: value ? '#1E293B' : '#94A3B8' }
                            ]}
                            value={value || (onPress ? placeholder : '')}
                            onChangeText={onChangeText}
                            placeholder={onPress ? '' : placeholder}
                            placeholderTextColor="#94A3B8"
                            multiline={multiline}
                            numberOfLines={multiline ? 4 : 1}
                            keyboardType={label === 'Mobile' ? 'phone-pad' : 'default'}
                            editable={!isReadOnly && !onPress}
                            onFocus={() => setFocusedField(label)}
                            onBlur={() => setFocusedField('')}
                        />
                    </View>
                    {onPress && (
                        <Ionicons name="chevron-down" size={20} color="#94A3B8" style={[styles.rightIcon, multiline && { marginTop: 12 }]} />
                    )}
                </TouchableOpacity>
            </View>
        );
    };

    const renderDropdownModal = (
        visible: boolean,
        setVisible: (visible: boolean) => void,
        options: { label: string, icon: string, color: string }[],
        title: string,
        onSelect: (val: string) => void,
        currentValue: string
    ) => (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
            <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setVisible(false)}>
                <View style={styles.bottomSheet} onStartShouldSetResponder={() => true}>
                    <View style={styles.sheetHandle} />
                    <View style={styles.sheetHeader}>
                        <Text style={styles.sheetTitle}>{title}</Text>
                        <TouchableOpacity onPress={() => setVisible(false)} style={styles.sheetCloseBtn}>
                            <Ionicons name="close" size={20} color="#64748B" />
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        data={options}
                        showsVerticalScrollIndicator={false}
                        keyExtractor={(item) => item.label}
                        contentContainerStyle={styles.sheetList}
                        renderItem={({ item }) => {
                            const isSelected = currentValue === item.label;
                            return (
                                <TouchableOpacity
                                    style={[styles.sheetOption, isSelected && styles.sheetOptionSelected]}
                                    onPress={() => {
                                        onSelect(item.label);
                                        setVisible(false);
                                    }}
                                >
                                    <View style={styles.sheetOptionLeft}>
                                        <View style={[styles.sheetIconWrapper, { backgroundColor: `${item.color}15` }]}>
                                            <Ionicons name={item.icon as any} size={20} color={item.color} />
                                        </View>
                                        <Text style={[styles.sheetOptionText, isSelected && styles.sheetOptionTextSelected]}>
                                            {item.label}
                                        </Text>
                                    </View>
                                    <View style={styles.radioOuter}>
                                        {isSelected && <View style={styles.radioInner} />}
                                    </View>
                                </TouchableOpacity>
                            );
                        }}
                    />
                </View>
            </TouchableOpacity>
        </Modal>
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            {renderHeader()}

            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.formCard}>
                        {renderInput('Name', name, setName, 'Enter full name', 'person')}
                        {renderInput('Mobile', mobile, setMobile, 'Enter mobile number', 'call', true)}

                        {/* Source Dropdown Trigger */}
                        {renderInput('Source', source, () => { }, 'Select Source', 'globe', true, false, false, () => {
                            Keyboard.dismiss();
                            setSourcePickerVisible(true);
                        })}

                        {/* Role Dropdown */}
                        {renderInput('Role', role, () => { }, 'Select Designation', 'briefcase', true, false, false, () => {
                            Keyboard.dismiss();
                            setRolePickerVisible(true);
                        })}

                        {/* Read Only Field */}
                        {renderInput('Assign Lead to', telecallerName, () => { }, '', 'headset', true, false, true)}

                        {/* Date Time Field - Ideally, hook to real DatePicker, mocked read-only for now UI */}
                        {renderInput('Chat Date & Time', chatDateTime, setChatDateTime, 'YYYY-MM-DD HH:mm', 'calendar', true, false, true)}
                    </View>

                    <View style={[styles.formCard, { marginTop: 16 }]}>
                        {renderInput('Remarks', remarks, setRemarks, 'Enter any additional details...', 'document-text', false, true)}
                    </View>
                </ScrollView>

                {/* Sticky Footer Buttons */}
                <View style={styles.footer}>
                    <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
                        onPress={handleSubmit}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                            <>
                                <Text style={styles.submitBtnText}>Create Lead</Text>
                                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" style={{ marginLeft: 6 }} />
                            </>
                        )}
                    </TouchableOpacity>
                </View>

            </KeyboardAvoidingView>

            {/* Bottom Sheet Modals */}
            {renderDropdownModal(sourcePickerVisible, setSourcePickerVisible, SOURCES, 'Select Lead Source', setSource, source)}
            {renderDropdownModal(rolePickerVisible, setRolePickerVisible, ROLES, 'Select Lead Role', setRole, role)}

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    container: {
        flex: 1,
        backgroundColor: '#F1F5F9', // softer background outside cards
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 16,
        paddingTop: 10,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
        zIndex: 10,
    },
    headerBtn: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0F172A',
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 2,
        fontWeight: '500',
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 100, // padding for footer
    },
    formCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    inputWrapper: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: '#334155',
        marginBottom: 8,
        letterSpacing: 0.3,
        textTransform: 'uppercase',
    },
    mandatoryStar: {
        color: '#EF4444',
        fontWeight: '800',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        borderRadius: 14,
        paddingHorizontal: 4,
        overflow: 'hidden',
    },
    inputContainerFocused: {
        borderColor: Colors.primary || '#3B82F6',
        backgroundColor: '#FFFFFF',
        shadowColor: Colors.primary || '#3B82F6',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 3,
    },
    inputContainerDisabled: {
        backgroundColor: '#F1F5F9',
        borderColor: '#E2E8F0',
    },
    iconWrapper: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        paddingRight: 14,
        fontSize: 15,
        color: '#1E293B',
        fontWeight: '600',
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
        paddingTop: 12, // Ensure text starts near the top in multiline
    },
    rightIcon: {
        paddingRight: 14,
    },
    // Footer sticky buttons
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        padding: 16,
        paddingBottom: Platform.OS === 'ios' ? 34 : 16, // safe area bottom padding
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 10,
        gap: 12,
    },
    cancelBtn: {
        flex: 1,
        backgroundColor: '#F1F5F9',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelBtnText: {
        color: '#64748B',
        fontWeight: '700',
        fontSize: 15,
    },
    submitBtn: {
        flex: 2,
        backgroundColor: Colors.primary || '#3B82F6',
        flexDirection: 'row',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.primary || '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    submitBtnDisabled: {
        opacity: 0.7,
    },
    submitBtnText: {
        color: '#FFFFFF',
        fontWeight: '800',
        fontSize: 15,
        letterSpacing: 0.5,
    },
    // Bottom Sheet Modals
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.4)',
        justifyContent: 'flex-end',
    },
    bottomSheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 24,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
        maxHeight: '80%',
    },
    sheetHandle: {
        width: 40,
        height: 5,
        backgroundColor: '#E2E8F0',
        borderRadius: 3,
        alignSelf: 'center',
        marginTop: 12,
        marginBottom: 20,
    },
    sheetHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sheetTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0F172A',
    },
    sheetCloseBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sheetList: {
        paddingBottom: 20,
    },
    sheetOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    sheetOptionSelected: {
        backgroundColor: 'transparent',
    },
    sheetOptionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sheetIconWrapper: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    sheetOptionText: {
        fontSize: 16,
        color: '#334155',
        fontWeight: '600',
    },
    sheetOptionTextSelected: {
        color: '#0F172A',
        fontWeight: '800',
    },
    radioOuter: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: Colors.primary || '#3B82F6',
    },
});

export default AddLeadScreen;
