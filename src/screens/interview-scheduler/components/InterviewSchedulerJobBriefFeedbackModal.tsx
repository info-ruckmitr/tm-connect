import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Pressable,
    Alert,
    ActivityIndicator,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../../theme/colors';
import { interviewSchedulerApi } from '../../../services/api';
import { useAppSelector } from '../../../store';

export interface JobBriefFeedbackData {
    name: string;
    jobLocation: string;
    route: string;
    requiredDrivers: string;
    vehicleType: string;
    licenseType: string;
    experience: string;
    fixedSalary: string;
    variableSalary: string;
    esiPf: 'Yes' | 'No';
    foodAllowance: string;
    tripIncentive: string;
    rehneKiSuvidha: 'Yes' | 'No';
    mileage: string;
    fastagRoadKharcha: 'Company' | 'Driver';
}

const SectionTitle = ({ title }: { title: string }) => (
    <Text style={st.sectionTitle}>{title}</Text>
);

const FloatingInput = ({ label, value, onChangeText, placeholder, keyboardType }: any) => (
    <View style={st.floatInputWrapper}>
        <TextInput
            style={st.floatInput}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder || label || ''}
            placeholderTextColor="#94A3B8"
            keyboardType={keyboardType || 'default'}
        />
        {label && <Text style={st.floatLabel}>{label}</Text>}
    </View>
);

const InterviewSchedulerJobBriefFeedbackModal = ({ visible, onClose, onSubmit, jobId, prefillName, jobData, leadData }: any) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [name, setName] = useState(prefillName || jobData?.transporter_name || '');
    const [jobLocation, setJobLocation] = useState(jobData?.location || '');
    const [route, setRoute] = useState(jobData?.route || '');
    const [requiredDrivers, setRequiredDrivers] = useState(String(jobData?.required_drivers || ''));
    const [vehicleType, setVehicleType] = useState(jobData?.vehicle_type || '');
    const [licenseType, setLicenseType] = useState(jobData?.license_type || '');
    const [experience, setExperience] = useState(jobData?.required_experience || '');
    const [fixedSalary, setFixedSalary] = useState(jobData?.salary_range || '');
    const [variableSalary, setVariableSalary] = useState('');
    const [esiPf, setEsiPf] = useState<'Yes' | 'No'>('No');
    const [foodAllowance, setFoodAllowance] = useState('');
    const [tripIncentive, setTripIncentive] = useState('');
    const [rehneKiSuvidha, setRehneKiSuvidha] = useState<'Yes' | 'No'>('No');
    const [mileage, setMileage] = useState('');
    const [fastagRoadKharcha, setFastagRoadKharcha] = useState<'Company' | 'Driver'>('Company');

    const handleSubmit = async () => {
        try {
            setIsSubmitting(true);
            const submitPayload: any = {
                unique_id: leadData?.tm_user_id || leadData?.id || '',
                job_id: jobData?.id || jobId || '',
                name,
                job_location: jobLocation,
                route,
                vehicle_type: vehicleType,
                license_type: licenseType,
                experience,
                salary_fixed: fixedSalary,
                salary_variable: variableSalary,
                esi_pf: esiPf,
                food_allowance: foodAllowance,
                trip_incentive: tripIncentive,
                rehne_ki_suvidha: rehneKiSuvidha,
                mileage,
                required_drivers: requiredDrivers,
            };

            const response = await interviewSchedulerApi.jobBrief.submit(submitPayload);
            if (response.success || response.data?.success) {
                Alert.alert('Success', 'Job brief saved');
                onSubmit(submitPayload);
                onClose();
            } else {
                Alert.alert('Error', response.data?.message || 'Failed');
            }
        } catch (error) {
            Alert.alert('Error', 'Submission failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <Pressable style={st.overlay} onPress={onClose}>
                <View style={st.sheet} onStartShouldSetResponder={() => true}>
                    <View style={st.handle} />
                    <View style={st.header}>
                        <Text style={st.headerTitle}>Interview Scheduler: Job Brief</Text>
                    </View>
                    <ScrollView contentContainerStyle={st.scrollContent}>
                        <SectionTitle title="Basic Info" />
                        <FloatingInput label="Name" value={name} onChangeText={setName} />
                        <FloatingInput label="Location" value={jobLocation} onChangeText={setJobLocation} />
                        <FloatingInput label="Required Drivers" value={requiredDrivers} onChangeText={setRequiredDrivers} keyboardType="numeric" />
                        <SectionTitle title="Vehicle" />
                        <FloatingInput label="Vehicle Type" value={vehicleType} onChangeText={setVehicleType} />
                    </ScrollView>
                    <View style={st.footer}>
                        <TouchableOpacity style={st.cancelBtn} onPress={onClose}><Text style={st.cancelBtnText}>Cancel</Text></TouchableOpacity>
                        <TouchableOpacity style={st.submitBtn} onPress={handleSubmit}>
                            {isSubmitting ? <ActivityIndicator color="#FFF" /> : <Text style={st.submitBtnText}>Save Brief</Text>}
                        </TouchableOpacity>
                    </View>
                </View>
            </Pressable>
        </Modal>
    );
};

const st = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    sheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '90%', paddingTop: 12 },
    handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', alignSelf: 'center', marginBottom: 16 },
    header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    headerTitle: { fontSize: 18, fontWeight: '800' },
    scrollContent: { padding: 20 },
    sectionTitle: { fontSize: 15, fontWeight: '800', marginBottom: 14, marginTop: 8 },
    floatInputWrapper: { marginBottom: 14 },
    floatInput: { borderWidth: 1.5, borderColor: '#CBD5E1', borderRadius: 12, padding: 14, fontSize: 14 },
    floatLabel: { position: 'absolute', top: -9, left: 14, fontSize: 11, backgroundColor: '#FFF', paddingHorizontal: 4 },
    footer: { flexDirection: 'row', padding: 20, gap: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
    cancelBtn: { flex: 1, height: 52, borderRadius: 14, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' },
    cancelBtnText: { fontWeight: '700', color: '#64748B' },
    submitBtn: { flex: 2, height: 52, borderRadius: 14, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
    submitBtnText: { fontWeight: '800', color: '#FFFFFF' },
});

export default InterviewSchedulerJobBriefFeedbackModal;
