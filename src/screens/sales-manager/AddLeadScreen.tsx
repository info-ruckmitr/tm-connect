import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    TextInput,
    StatusBar,
    Alert,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';

const AddLeadScreen = ({ navigation }: any) => {
    const [formData, setFormData] = useState({
        companyName: '',
        contactPerson: '',
        mobileNumber: '',
        email: '',
        expectedValue: '',
        priority: 'Medium',
        notes: ''
    });

    const priorities = ['Low', 'Medium', 'High'];

    const handleSave = () => {
        if (!formData.companyName || !formData.mobileNumber) {
            Alert.alert('Error', 'Please fill in Company Name and Mobile Number');
            return;
        }

        // Mock success
        Alert.alert('Success', 'Lead added successfully', [
            { text: 'OK', onPress: () => navigation.goBack() }
        ]);
    };

    const FormInput = ({ label, value, onChangeText, placeholder, keyboardType = 'default', multiline = false }: any) => (
        <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{label}</Text>
            <TextInput
                style={[styles.input, multiline && styles.textArea]}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor="#94A3B8"
                keyboardType={keyboardType}
                multiline={multiline}
            />
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="close" size={28} color="#1E293B" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Add New Lead</Text>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                    <Text style={styles.saveBtnText}>Save</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Business Details</Text>
                        <FormInput
                            label="Company Name *"
                            placeholder="e.g. Global Logistics Ltd"
                            value={formData.companyName}
                            onChangeText={(t: string) => setFormData({ ...formData, companyName: t })}
                        />
                        <FormInput
                            label="Contact Person"
                            placeholder="Full name"
                            value={formData.contactPerson}
                            onChangeText={(t: string) => setFormData({ ...formData, contactPerson: t })}
                        />
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Contact Information</Text>
                        <FormInput
                            label="Mobile Number *"
                            placeholder="10-digit number"
                            keyboardType="phone-pad"
                            value={formData.mobileNumber}
                            onChangeText={(t: string) => setFormData({ ...formData, mobileNumber: t })}
                        />
                        <FormInput
                            label="Email Address"
                            placeholder="email@company.com"
                            keyboardType="email-address"
                            value={formData.email}
                            onChangeText={(t: string) => setFormData({ ...formData, email: t })}
                        />
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Deal Information</Text>
                        <FormInput
                            label="Expected Value (Annual)"
                            placeholder="e.g. 5,00,000"
                            keyboardType="numeric"
                            value={formData.expectedValue}
                            onChangeText={(t: string) => setFormData({ ...formData, expectedValue: t })}
                        />

                        <Text style={styles.inputLabel}>Priority Level</Text>
                        <View style={styles.priorityContainer}>
                            {priorities.map(p => (
                                <TouchableOpacity
                                    key={p}
                                    style={[
                                        styles.priorityOption,
                                        formData.priority === p && styles.activePriorityOption,
                                        formData.priority === p && { borderColor: p === 'High' ? '#EF4444' : p === 'Medium' ? '#F59E0B' : '#3B82F6' }
                                    ]}
                                    onPress={() => setFormData({ ...formData, priority: p })}
                                >
                                    <Text style={[
                                        styles.priorityText,
                                        formData.priority === p && styles.activePriorityText,
                                        formData.priority === p && { color: p === 'High' ? '#EF4444' : p === 'Medium' ? '#F59E0B' : '#3B82F6' }
                                    ]}>{p}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.section}>
                        <FormInput
                            label="Additional Notes"
                            placeholder="Add any specific requirements..."
                            multiline
                            value={formData.notes}
                            onChangeText={(t: string) => setFormData({ ...formData, notes: t })}
                        />
                    </View>

                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    backBtn: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
    },
    saveBtn: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: '#3B82F6',
    },
    saveBtnText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 14,
    },
    scrollContent: {
        padding: 20,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#64748B',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 16,
    },
    inputGroup: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 48,
        fontSize: 15,
        color: '#1E293B',
    },
    textArea: {
        height: 100,
        paddingTop: 12,
        textAlignVertical: 'top',
    },
    priorityContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    priorityOption: {
        flex: 1,
        height: 44,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F8FAFC',
    },
    activePriorityOption: {
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
    },
    priorityText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
    },
    activePriorityText: {
        fontWeight: '800',
    }
});

export default AddLeadScreen;
