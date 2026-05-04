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
import { matchmakingTelecallingApi } from '../../../services/api';
import { useAppSelector } from '../../../store';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface JobBriefFeedbackData {
    // Basic Information
    name: string;
    jobLocation: string;
    route: string;
    requiredDrivers: string;
    // Vehicle & License
    vehicleType: string;
    licenseType: string;
    experience: string;
    // Salary Details
    fixedSalary: string;
    variableSalary: string;
    // Benefits & Allowances
    esiPf: 'Yes' | 'No';
    foodAllowance: string;
    tripIncentive: string;
    rehneKiSuvidha: 'Yes' | 'No';
    // Other Details
    mileage: string;
    fastagRoadKharcha: 'Company' | 'Driver';
}

interface Props {
    visible: boolean;
    onClose: () => void;
    onSubmit: (data: JobBriefFeedbackData) => void;
    jobId?: string;
    prefillName?: string;
    jobData?: any; // Job data from API to auto-fill
    leadData?: any; // Lead/transporter data for API call
    callType?: string; // 'manual' or 'ivr'
}

// ─── Sub-components ──────────────────────────────────────────────────────────

const SectionTitle = ({ title }: { title: string }) => (
    <Text style={st.sectionTitle}>{title}</Text>
);

const FloatingInput = ({
    label,
    value,
    onChangeText,
    placeholder,
    keyboardType,
}: {
    label?: string;
    value: string;
    onChangeText: (v: string) => void;
    placeholder?: string;
    keyboardType?: any;
}) => (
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

const DropdownPicker = ({
    label,
    value,
    options,
    onSelect,
}: {
    label?: string;
    value: string;
    options: string[];
    onSelect: (v: string) => void;
}) => {
    const [open, setOpen] = useState(false);
    return (
        <View style={st.floatInputWrapper}>
            <TouchableOpacity
                style={[st.floatInput, st.dropdownRow]}
                onPress={() => setOpen(!open)}
            >
                <Text style={[st.dropdownValue, !value && { color: '#94A3B8' }]}>
                    {value || label || 'Select'}
                </Text>
                <Ionicons
                    name={open ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#64748B"
                />
            </TouchableOpacity>
            {label && <Text style={st.floatLabel}>{label}</Text>}
            {open && (
                <View style={st.dropdownList}>
                    {options.map(opt => (
                        <TouchableOpacity
                            key={opt}
                            style={[st.dropdownItem, value === opt && st.dropdownItemActive]}
                            onPress={() => {
                                onSelect(opt);
                                setOpen(false);
                            }}
                        >
                            <Text style={[st.dropdownItemText, value === opt && { color: Colors.primary, fontWeight: '700' }]}>
                                {opt}
                            </Text>
                            {value === opt && (
                                <Ionicons name="checkmark" size={16} color={Colors.primary} />
                            )}
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>
    );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const JobBriefFeedbackModal = ({ visible, onClose, onSubmit, jobId, prefillName, jobData, leadData, callType }: Props) => {
    const { user } = useAppSelector(state => state.auth);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Helper function to safely get numeric value or empty string
    const getNumericValue = (value: any): string => {
        if (value === null || value === undefined || value === '') return '';
        return String(value);
    };

    // Helper function to get Yes/No value
    const getYesNoValue = (value: any): 'Yes' | 'No' => {
        if (!value) return 'No';
        const str = String(value).toLowerCase();
        return str === 'yes' || str === '1' || str === 'true' ? 'Yes' : 'No';
    };

    // Basic Information
    const [name, setName] = useState(prefillName || jobData?.transporter_name || jobData?.name || '');
    const [jobLocation, setJobLocation] = useState(jobData?.location || jobData?.job_location || '');
    const [route, setRoute] = useState(jobData?.route || '');
    const [requiredDrivers, setRequiredDrivers] = useState(getNumericValue(jobData?.applicants_count || jobData?.required_drivers || ''));

    // Vehicle & License
    const [vehicleType, setVehicleType] = useState(jobData?.vehicle_type || '');
    const [licenseType, setLicenseType] = useState(jobData?.license_type || '');
    const [experience, setExperience] = useState(jobData?.experience_required || jobData?.experience || '');

    // Salary Details
    const [fixedSalary, setFixedSalary] = useState(jobData?.salary_range || jobData?.salary_fixed || '');
    const [variableSalary, setVariableSalary] = useState(getNumericValue(jobData?.salary_variable || ''));

    // Benefits & Allowances
    const [esiPf, setEsiPf] = useState<'Yes' | 'No'>(getYesNoValue(jobData?.benefits?.esi_pf || jobData?.esi_pf));
    const [foodAllowance, setFoodAllowance] = useState(getNumericValue(jobData?.benefits?.food_allowance || jobData?.food_allowance || ''));
    const [tripIncentive, setTripIncentive] = useState(getNumericValue(jobData?.trip_incentive || ''));
    const [rehneKiSuvidha, setRehneKiSuvidha] = useState<'Yes' | 'No'>(getYesNoValue(jobData?.benefits?.stay || jobData?.rehne_ki_suvidha));

    // Other Details
    const [mileage, setMileage] = useState(jobData?.mileage || '');
    const [fastagRoadKharcha, setFastagRoadKharcha] = useState<'Company' | 'Driver'>(
        jobData?.fast_tag_road_kharcha === 'Driver' ? 'Driver' : 'Company'
    );

    const handleSubmit = async () => {
        if (!name.trim()) {
            Alert.alert('Required', 'Please enter the transporter name.');
            return;
        }
        if (!jobLocation.trim()) {
            Alert.alert('Required', 'Please enter the job location.');
            return;
        }

        try {
            setIsSubmitting(true);

            // Prepare the data for onSubmit callback
            const jobBriefData = {
                name,
                jobLocation,
                route,
                requiredDrivers,
                vehicleType,
                licenseType,
                experience,
                fixedSalary,
                variableSalary,
                esiPf,
                foodAllowance,
                tripIncentive,
                rehneKiSuvidha,
                mileage,
                fastagRoadKharcha,
            };

            // Prepare the payload according to user requirements
            const submitPayload: any = {
                unique_id: leadData?.unique_id || leadData?.tm_user_id || leadData?.transporter_tm_id || leadData?.tmid || jobData?.unique_id || jobData?.tm_user_id || '',
                job_id: leadData?.job_id || leadData?.tm_job_id || jobData?.job_id || jobData?.tm_job_id || jobId || leadData?.id || '',
                closed_job: 0,
                name: name,
                job_location: jobLocation,
                route: route,
                vehicle_type: vehicleType,
                license_type: licenseType,
                experience: experience,
                salary_fixed: fixedSalary,
                salary_variable: variableSalary ? Number(variableSalary) : 0,
                esi_pf: esiPf,
                food_allowance: foodAllowance ? Number(foodAllowance) : 0,
                trip_incentive: tripIncentive ? Number(tripIncentive) : 0,
                rehne_ki_suvidha: rehneKiSuvidha,
                mileage: mileage,
                fast_tag_road_kharcha: 0, // Defaulting to 0 as per example req body
                required_drivers: requiredDrivers,
            };

            console.log('--- Submit Job Brief Payload ---');
            console.log(JSON.stringify(submitPayload, null, 2));

            const response = await matchmakingTelecallingApi.jobBrief.submit(submitPayload);

            console.log('--- Submit Job Brief Response ---');
            console.log(JSON.stringify(response.data, null, 2));

            if (response.data?.success === false || response.success === false) {
                throw new Error(response.data?.message || response.message || 'Failed to submit job brief');
            }

            Alert.alert('Success', 'Job brief saved successfully');
            onSubmit(jobBriefData);
            onClose();
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to save job brief');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable style={st.overlay} onPress={onClose}>
                <View style={st.sheet} onStartShouldSetResponder={() => true}>

                    {/* Drag Handle */}
                    <View style={st.handle} />

                    {/* Header */}
                    <View style={st.header}>
                        <View style={st.headerLeft}>
                            <View style={st.headerIconBox}>
                                <Ionicons name="document-text" size={22} color={Colors.primary} />
                            </View>
                            <View>
                                <Text style={st.headerTitle}>Job Brief Feedback</Text>
                                <Text style={st.headerSub}>Job ID: {jobId || 'N/A'}</Text>
                            </View>
                        </View>
                        <View style={st.requiredBadge}>
                            <Text style={st.requiredText}>Required</Text>
                        </View>
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={st.scrollContent}
                        keyboardShouldPersistTaps="handled"
                    >

                        {/* ── Basic Information ── */}
                        <SectionTitle title="Basic Information" />
                        <FloatingInput
                            label="Name *"
                            value={name}
                            onChangeText={setName}
                        />
                        <FloatingInput
                            label="Job Location"
                            value={jobLocation}
                            onChangeText={setJobLocation}
                        />
                        <FloatingInput
                            placeholder="Route"
                            value={route}
                            onChangeText={setRoute}
                        />
                        <FloatingInput
                            placeholder="Required Drivers"
                            value={requiredDrivers}
                            onChangeText={setRequiredDrivers}
                            keyboardType="numeric"
                        />

                        {/* ── Vehicle & License ── */}
                        <SectionTitle title="Vehicle & License" />
                        <FloatingInput
                            label="Vehicle Type"
                            value={vehicleType}
                            onChangeText={setVehicleType}
                        />
                        <FloatingInput
                            label="License Type"
                            value={licenseType}
                            onChangeText={setLicenseType}
                        />
                        <FloatingInput
                            label="Experience"
                            value={experience}
                            onChangeText={setExperience}
                            placeholder="e.g. 5-10 years"
                        />

                        {/* ── Salary Details ── */}
                        <SectionTitle title="Salary Details" />
                        <FloatingInput
                            placeholder="Fixed Salary"
                            value={fixedSalary}
                            onChangeText={setFixedSalary}
                            keyboardType="numeric"
                        />
                        <FloatingInput
                            placeholder="Variable Salary"
                            value={variableSalary}
                            onChangeText={setVariableSalary}
                            keyboardType="numeric"
                        />

                        {/* ── Benefits & Allowances ── */}
                        <SectionTitle title="Benefits & Allowances" />
                        <DropdownPicker
                            label="ESI/PF"
                            value={esiPf}
                            options={['Yes', 'No']}
                            onSelect={v => setEsiPf(v as 'Yes' | 'No')}
                        />
                        <FloatingInput
                            placeholder="Food Allowance"
                            value={foodAllowance}
                            onChangeText={setFoodAllowance}
                        />
                        <FloatingInput
                            placeholder="Trip Incentive"
                            value={tripIncentive}
                            onChangeText={setTripIncentive}
                        />
                        <DropdownPicker
                            label="Rehne Ki Suvidha"
                            value={rehneKiSuvidha}
                            options={['Yes', 'No']}
                            onSelect={v => setRehneKiSuvidha(v as 'Yes' | 'No')}
                        />

                        {/* ── Other Details ── */}
                        <SectionTitle title="Other Details" />
                        <FloatingInput
                            placeholder="Mileage"
                            value={mileage}
                            onChangeText={setMileage}
                        />
                        <DropdownPicker
                            label="FASTag/Road Kharcha"
                            value={fastagRoadKharcha}
                            options={['Company', 'Driver']}
                            onSelect={v => setFastagRoadKharcha(v as 'Company' | 'Driver')}
                        />

                        <View style={{ height: 20 }} />
                    </ScrollView>

                    {/* Footer Buttons */}
                    <View style={st.footer}>
                        <TouchableOpacity style={st.cancelBtn} onPress={onClose} disabled={isSubmitting}>
                            <Text style={st.cancelBtnText}>Skip</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[st.submitBtn, isSubmitting && { opacity: 0.8 }]} onPress={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? (
                                <ActivityIndicator color="#FFFFFF" size="small" />
                            ) : (
                                <>
                                    <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                                    <Text style={st.submitBtnText}>Save Job Brief</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Pressable>
        </Modal>
    );
};

export default JobBriefFeedbackModal;

// ─── Styles ──────────────────────────────────────────────────────────────────

const st = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        maxHeight: '92%',
        paddingTop: 12,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#CBD5E1',
        alignSelf: 'center',
        marginBottom: 16,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    headerIconBox: {
        width: 46,
        height: 46,
        borderRadius: 14,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0F172A',
    },
    headerSub: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
        marginTop: 2,
    },
    requiredBadge: {
        backgroundColor: '#FEF3C7',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
    },
    requiredText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#D97706',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 14,
        marginTop: 8,
    },
    floatInputWrapper: {
        position: 'relative',
        marginBottom: 14,
    },
    floatLabel: {
        position: 'absolute',
        top: -9,
        left: 14,
        fontSize: 11,
        fontWeight: '600',
        color: '#64748B',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 4,
    },
    floatInput: {
        borderWidth: 1.5,
        borderColor: '#CBD5E1',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 14,
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '600',
        backgroundColor: '#FFFFFF',
    },
    dropdownRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    dropdownValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0F172A',
    },
    dropdownList: {
        position: 'absolute',
        top: '100%',
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        zIndex: 999,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
        marginTop: 4,
        overflow: 'hidden',
    },
    dropdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    dropdownItemActive: {
        backgroundColor: '#F0FDF4',
    },
    dropdownItemText: {
        fontSize: 14,
        color: '#374151',
        fontWeight: '500',
    },
    footer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 16,
        gap: 12,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        backgroundColor: '#FFFFFF',
    },
    cancelBtn: {
        flex: 1,
        height: 52,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
    },
    cancelBtnText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#64748B',
    },
    submitBtn: {
        flex: 2,
        height: 52,
        borderRadius: 14,
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    submitBtnText: {
        fontSize: 15,
        fontWeight: '800',
        color: '#FFFFFF',
    },
});
