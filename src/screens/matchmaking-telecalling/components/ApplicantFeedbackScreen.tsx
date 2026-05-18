import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    StatusBar,
    Alert,
    BackHandler,
    ActivityIndicator,
    Modal,
    Dimensions,
    Image,
    Platform,
    NativeModules,
    PermissionsAndroid,
    FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors } from '../../../theme/colors';
import { api, matchmakingTelecallingApi, API_CONFIG } from '../../../services/api';
import { useAppSelector, useAppDispatch } from '../../../store';
import { setDriverFeedback, showTransporterCard, clearAllFeedback } from '../../../store/slices/feedbackSlice';
import { calculateAge, formatDate } from '../../../utils/leadHelper';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ApplicantFeedbackScreenProps {
    navigation: any;
    route: any;
}

interface Question {
    id: number;
    text: string;
    points?: number;
    expected?: string;
    autoReject?: boolean;
    options?: string[];
}

interface Module {
    id: string;
    title: string;
    questions: Question[];
}

const STATUS_OPTIONS = [
    { id: 'connected', label: 'Connected', color: '#10B981', bgColor: '#F0FDF4', borderColor: '#BBF7D0' },
    { id: 'not_connected', label: 'Not Connected', color: '#F59E0B', bgColor: '#FFFBEB', borderColor: '#FEF3C7' },
    { id: 'callback', label: 'Call Back Later', color: '#3B82F6', bgColor: '#EFF6FF', borderColor: '#DBEAFE' },
];

const CONNECTED_SUB_OPTIONS = [
    'Interested in the Job',
    'Not Interested - Found Another Job',
    'Interested in Greenline — following up with questions.',
    'Update the Greenline - Physical Interview Availability.',
    'Driver Interview Trip Consent',
    'Not Interested - Salary Too Low',
    'Not Interested - Location Issue',
    'Not Interested - Vehicle Type Mismatch',
    'Wants More Details About Job',
    'Will Think and Call Back',
    'Already Working with This Transporter',
    'Driver Wants to Connect with Trasnporter',
    'Not a Genuine Driver',
    'MatchMaking Done',
    'Will Confirm later',
    'others',
];

const NOT_CONNECTED_SUB_OPTIONS = [
    'Ringing - No Answer',
    'Switched Off',
    'Not Reachable',
    'Call Disconnected',
    'Number Busy',
    'Wrong Number',
];

const CALLBACK_OPTIONS = [
    'Busy Right Now - Call Later',
    'Call Tomorrow Morning',
    'Call In Evening',
    'Call After 2 Days',
    'Asked to call at specific time',
];

// Match status options for job matching
const MATCH_STATUS_OPTIONS = [
    'selected',
    'not_matched',
    'pending',
    'rejected',
];

// Simplified Greenline screening questions
const GREENLINE_MODULES: Module[] = [
    {
        id: 'A',
        title: 'अनुभाग A: मूल जानकारी एवं अनुभव (Basic Profile & Experience)',
        questions: [
            { id: 1, text: '1. कृपया अपना पूरा नाम बताइए, जैसा कि आपके ड्राइविंग लाइसेंस में लिखा है।', expected: 'Yes' },
            { id: 2, text: '2. आपको ट्रेलर वाहन चलाने का कुल कितना वर्षों का अनुभव है? (कम से कम 3 वर्ष अनिवार्य)', points: 15, expected: 'Yes', autoReject: true },
            { id: 3, text: '3. आपने किस प्रकार के ट्रेलर चलाए हैं? (कंटेनर, फ्लैटबेड, मल्टी-एक्सियल, टैंकर आदि)', points: 5, expected: 'Yes' },
            { id: 4, text: '4. क्या आप वर्तमान में ट्रेलर चला रहे हैं? यदि नहीं, तो आख़िरी बार कब चलाया था?', expected: 'Yes' },
            { id: 5, text: '5. आपने आख़िरी बार किस ट्रांसपोर्टर या कंपनी के साथ काम किया था? उनके मालिक या सुपरवाइज़र का नाम बता सकते हैं?', expected: 'Yes' },
            { id: 6, text: '6. जिस ट्रेलर को आप आख़िरी बार चला रहे थे, उसका अनुमानित GVW (वजन क्षमता) कितना था?', points: 5, expected: 'Yes' },
        ]
    },
    {
        id: 'B',
        title: 'अनुभाग B: दस्तावेज़ एवं पहचान की समानता (Document Consistency – अनिवार्य)',
        questions: [
            { id: 7, text: '7. क्या आपके ड्राइविंग लाइसेंस, आधार कार्ड और पैन कार्ड में आपका नाम, पिता का नाम और जन्मनतिथि बिल्कुल एक जैसी है?', points: 15, expected: 'Yes', autoReject: true },
            { id: 8, text: '8. क्या आपके सभी दस्तावेज़ (DL, आधार, पैन) वैध और मूल (Original) हैं?', points: 5, expected: 'Yes', autoReject: true },
            { id: 9, text: '9. क्या आपको कभी किसी कंपनी ने दस्तावेज़ों में गड़बड़ी या वेरिफिकेशन फेल होने के कारण रिजेक्ट किया है?', expected: 'No' },
        ]
    },
    {
        id: 'C',
        title: 'अनुभाग C: अनुशासन, नियम और पृष्ठभूमि (Compliance & Background)',
        questions: [
            { id: 10, text: '10. क्या आपको कभी किसी ट्रांसपोर्टर या कंपनी ने फाइन किया, सस्पेंड किया या ब्लैकलिस्ट किया है?', points: 5, expected: 'No' },
            { id: 11, text: '11. क्या ट्रेलर चलाते समय आपका कभी कोई एक्सीडेंट हुआ है? यदि हाँ, तो कारण बताइए।', points: 5, expected: 'No' },
            { id: 12, text: '12. क्या आप ग्रीनलाइन के सभी नियम और SOPs को सख्ती से फॉलो करने के लिए तैयार हैं, भले ही वे आपकी पुरानी कंपनी से अलग हों?', points: 2.5, expected: 'Yes' },
            { id: 13, text: '13. क्या आप स्पीड लिमिट, रूट डिसिप्लिन और रेस्ट ऑवर्स जैसे नियमों का पालन करते हैं?', points: 2.5, expected: 'Yes' },
        ]
    },
    {
        id: 'D',
        title: 'अनुभाग D: लोकेशन, रूट और ऑपरेशन की तैयारी',
        questions: [
            { id: 14, text: '14. क्या आप ग्रीनलाइन द्वारा बताए गए इंटरव्यू लोकेशन पर उसी तय तारीख़ को रिपोर्ट करने के लिए पूरी तरह तैयार हैं?', points: 8, expected: 'Yes', autoReject: true },
            { id: 15, text: '15. क्या कोई मेडिकल, पारिवारिक या व्यक्तिगत समस्या है, जिससे आप तय तारीख़ पर रिपोर्ट नहीं कर पाएंगे?', expected: 'No' },
            { id: 16, text: '16. क्या आप इंटरव्यू के बाद आपको दिए गए किसी भी रूट पर गाड़ी चलाने के लिए तैयार हैं?', points: 2.5, expected: 'Yes' },
            { id: 17, text: '17. क्या आप लंबी दूरी, नाइट ड्राइविंग और इंटरस्टेट रूट्स पर काम करने के लिए तैयार हैं?', points: 2.5, expected: 'Yes' },
            { id: 18, text: '18. अगर अचानक रूट या वाहन बदल दिया जाए, तो आप सामान्यतः कैसे प्रतिक्रिया देते हैं?', points: 2, expected: 'Yes' },
        ]
    },
    {
        id: 'E',
        title: 'अनुभाग E: मेडिकल एवं फिटनेस',
        questions: [
            { id: 19, text: '19. क्या आपको कोई मेडिकल समस्या है जैसे आंखों की कमजोरी, BP, डायबिटीज, कमर दर्द आदि, जो लंबी दूरी की ड्राइविंग को प्रभावित कर सकती है?', expected: 'No' },
            { id: 20, text: '20. क्या आपने पिछले 12 महीनों में कोई मेडिकल फिटनेस चेकअप करवाया है?', expected: 'Yes' },
        ]
    },
    {
        id: 'F',
        title: 'अनुभाग F: टेक्नोलॉजी एवं इंटरव्यू की तैयारी',
        questions: [
            { id: 21, text: '21. क्या आपके पास स्मार्टफोन है जिसमें कैमरा, इंटरनेट और वीडियो कॉलिंग की सुविधा है?', points: 3, expected: 'Yes' },
            { id: 22, text: '22. क्या आप ग्रीनलाइन अधिकारियों के साथ जब भी कहा जाए, वीडियो इंटरव्यू देने के लिए तैयार हैं?', points: 3, expected: 'Yes' },
            { id: 23, text: '23. क्या आप इंटरव्यू और ऑनबोर्डिंग प्रक्रिया के दौरान अपना फोन चालू और reachable रखेंगे?', points: 2, expected: 'Yes' },
            { id: 24, text: '24. क्या आप मोबाइल ऐप के ज़रिए हाज़िरी, ट्रिप अपडेट या डॉक्यूमेंट अपलोड करने में सहज हैं?', points: 2, expected: 'Yes' },
        ]
    },
    {
        id: 'G',
        title: 'अनुभाग G: वेरिफिकेशन एवं सहमति (Mandatory Consent)',
        questions: [
            { id: 25, text: '25. क्या आप अपने ID, कोर्ट चेक और एड्रेस वेरिफिकेशन से जुड़े OTP साझा करने के लिए सहमत हैं?', points: 5, expected: 'Yes', autoReject: true },
            { id: 26, text: '26. क्या आप बैकग्राउंड वेरिफिकेशन (कोर्ट, पुलिस, एड्रेस चेक) के लिए अपनी पूरी सहमति देते हैं?', points: 5, expected: 'Yes', autoReject: true },
        ]
    },
    {
        id: 'H',
        title: 'अनुभाग H: वित्तीय स्थिति एवं स्थिरता',
        questions: [
            { id: 27, text: '27. क्या आपके ऊपर किसी ट्रांसपोर्टर से लिया हुआ कोई लोन या एडवांस है, जो जॉइनिंग में रुकावट बन सकता है?', expected: 'No' },
            { id: 28, text: '28. क्या आप कंपनी के सैलरी साइकिल (मासिक / पखवाड़ा) से सहज हैं, या आपको रोज़ाना एडवांस की आवश्यकता होती है?', expected: 'Yes' },
        ]
    },
    {
        id: 'I',
        title: 'अनुभाग I: गंभीरता और अंतिम प्रतिबद्धता',
        questions: [
            { id: 29, text: '29. यदि ग्रीनलाइन द्वारा चयन हो जाता है, तो आप कितने दिनों में जॉइन कर सकते हैं?', expected: 'Yes' },
            { id: 30, text: '30. आप ग्रीनलाइन के साथ काम क्यों करना चाहते हैं, अपनी पिछली या मौजूदा कंपनी के बजाय?', expected: 'Yes' },
            { id: 31, text: '31. क्या आपने कभी बिना बताए बीच में नौकरी छोड़ी है? यदि हाँ, तो कारण क्या था?', expected: 'No' },
            { id: 32, text: '32. यदि चयन हो जाता है, तो क्या आप पक्का कमिट करते हैं कि इंटरव्यू या सिलेक्शन के बाद ड्रॉप नहीं करेंगे?', points: 5, expected: 'Yes' },
            { id: 33, text: '33. क्या आवेदक की जन्म तिथि दस्तावेज़ों और कॉल के आधार पर सही लगती है?', expected: 'Yes', options: ['Yes', 'No', 'Maybe'] },
        ]
    }
];


const ApplicantFeedbackScreen = ({ navigation, route }: ApplicantFeedbackScreenProps) => {
    const { leadData, job_info, callType, callHistoryId, callLogId, matchId, isJobMatching, isIvrCall, isJobBriefCall, jobBriefId, prefilledStatus, prefilledFeedback, prefilledRemarks, prefilledMatchStatus } = route.params || {};
    const { user } = useAppSelector(state => state.auth);
    const { driverFeedback } = useAppSelector(state => state.feedback);
    const dispatch = useAppDispatch();

    const [mainStatus, setMainStatus] = useState<string | null>(null);
    const [subStatus, setSubStatus] = useState<string | null>(null);
    const [remarks, setRemarks] = useState('');
    const [matchStatus, setMatchStatus] = useState<string>('Pending');
    const [recording, setRecording] = useState<any>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [recordingsList, setRecordingsList] = useState<any[]>([]);
    const [showRecordingsModal, setShowRecordingsModal] = useState(false);
    const [isLoadingRecordings, setIsLoadingRecordings] = useState(false);
    const [recordingSearchQuery, setRecordingSearchQuery] = useState('');
    const [filteredRecordings, setFilteredRecordings] = useState<any[]>([]);

    // Load prefilled data from navigation params or Redux
    React.useEffect(() => {
        // Check if we have prefilled data from navigation params (after transporter feedback)
        if (prefilledStatus || prefilledFeedback) {
            console.log('Loading prefilled driver feedback from navigation params');
            setMainStatus(prefilledStatus || null);
            setSubStatus(prefilledFeedback || null);
            setRemarks(prefilledRemarks || '');
            setMatchStatus(prefilledMatchStatus || 'Pending');
        } else if (driverFeedback && driverFeedback.leadData?.id === leadData?.id) {
            // Fallback: Check Redux state for driver feedback
            console.log('Loading driver feedback from Redux state');
            setMainStatus(driverFeedback.callStatus || null);
            setSubStatus(driverFeedback.callFeedback || null);
            setRemarks(driverFeedback.callRemarks || '');
            setMatchStatus(driverFeedback.matchStatus || 'Pending');
        }
    }, [prefilledStatus, prefilledFeedback, prefilledRemarks, prefilledMatchStatus, driverFeedback, leadData]);


    // Greenline Modal State
    const [showGreenlineModal, setShowGreenlineModal] = useState(false);
    const [greenlineAnswers, setGreenlineAnswers] = useState<Record<number, string>>({});
    const [physicalInterviewDate, setPhysicalInterviewDate] = useState<Date | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showNativeDatePicker, setShowNativeDatePicker] = useState(false);
    const [datePickerStep, setDatePickerStep] = useState<'date' | 'time'>('date');
    const [greenlineResult, setGreenlineResult] = useState<{
        score: number,
        decision: 'GREEN' | 'AMBER' | 'RED',
        status: 'pending' | 'accepted' | 'rejected' | 'shortlisted',
        breakdown: Record<string, { earned: number; total: number; details: string }>
    } | null>(null);

    const [driverProfile, setDriverProfile] = useState<any>(null);
    const [verificationData, setVerificationData] = useState<any>(null);
    const [isLoadingProfile, setIsLoadingProfile] = useState(false);

    const fetchDriverProfile = async () => {
        if (!leadData?.id) return;
        try {
            setIsLoadingProfile(true);
            const response = await api.leads.getById(leadData.id);
            if (response.data?.status && response.data?.data) {
                setDriverProfile(response.data.data.profile);
                setVerificationData(response.data.data.verification);
            }
        } catch (error) {
            console.error('Error fetching driver profile:', error);
        } finally {
            setIsLoadingProfile(false);
        }
    };

    const getVerificationStyles = (status: string) => {
        const isPending = !status || status.toLowerCase().includes('pending') || status.toLowerCase().includes('not verified');
        return {
            bg: isPending ? '#FEF3C7' : '#DCFCE7',
            border: isPending ? '#FCD34D' : '#BBF7D0',
            text: isPending ? '#92400E' : '#166534'
        };
    };

    // Disable hardware back button
    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                Alert.alert('Feedback Required', 'Please submit applicant feedback before continuing.');
                return true;
            };

            const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

            return () => subscription.remove();
        }, [])
    );

    // Filter recordings when search query changes
    React.useEffect(() => {
        if (recordingSearchQuery.trim() === '') {
            setFilteredRecordings(recordingsList);
        } else {
            const query = recordingSearchQuery.toLowerCase();
            const filtered = recordingsList.filter(rec =>
                (rec.title && rec.title.toLowerCase().includes(query)) ||
                (rec.folder && rec.folder.toLowerCase().includes(query))
            );
            setFilteredRecordings(filtered);
        }
    }, [recordingSearchQuery, recordingsList]);

    const requestStoragePermissions = async () => {
        if (Platform.OS !== 'android') return true;
        try {
            if (Number(Platform.Version) >= 33) {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } else {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            }
        } catch (err) {
            console.warn(err);
            return false;
        }
    };

    const handleUploadRecording = async () => {
        const hasPermission = await requestStoragePermissions();
        if (!hasPermission) {
            Alert.alert('Permission Denied', 'Storage permission is required to access call recordings.');
            return;
        }

        try {
            setIsLoadingRecordings(true);
            setRecordingSearchQuery('');
            setShowRecordingsModal(true);

            const { MusicLibrary } = NativeModules;
            if (!MusicLibrary) {
                Alert.alert('Error', 'Native module "MusicLibrary" not found.');
                setShowRecordingsModal(false);
                return;
            }

            const songs = await MusicLibrary.getSongs();
            console.log('Fetched recordings count:', songs.length);
            setRecordingsList(songs);
            setFilteredRecordings(songs);
        } catch (error) {
            console.error('Error fetching recordings:', error);
            Alert.alert('Error', 'Failed to access phone recordings. Please check permissions.');
            setShowRecordingsModal(false);
        } finally {
            setIsLoadingRecordings(false);
        }
    };

    const handleSelectRecording = async (rec: any) => {
        try {
            const { MusicLibrary } = NativeModules;
            // Copy to app storage to ensure access during upload
            const safePath = await MusicLibrary.copyToAppStorage(rec.path);

            // Determine mimetype from extension
            const extension = rec.path.split('.').pop()?.toLowerCase() || 'mp3';
            let mimetype = 'audio/mpeg'; // default for mp3
            if (extension === 'wav') mimetype = 'audio/wav';
            else if (extension === 'ogg') mimetype = 'audio/ogg';
            else if (extension === 'm4a') mimetype = 'audio/x-m4a';
            else if (extension === 'mp3') mimetype = 'audio/mpeg';

            setRecording({
                name: rec.title ? `${rec.title}.${extension}` : `recording.${extension}`,
                size: rec.duration ? `${Math.round(rec.duration / 1000)}s` : 'Unknown',
                uri: `file://${safePath}`,
                type: mimetype,
            });
            setShowRecordingsModal(false);
        } catch (error) {
            console.error('Error selecting recording:', error);
            Alert.alert('Error', 'Failed to process selected file.');
        }
    };

    const calculateResult = (answers: Record<number, string>) => {
        let totalScore = 0;
        let isAutoRejected = false;
        let hasMajorIssue = false;
        const breakdown: Record<string, { earned: number; total: number; details: string }> = {};

        console.log('=== CALCULATING SCREENING SCORE (BACKEND LOGIC) ===');
        console.log('Answers received:', JSON.stringify(answers));

        // Convert answers to lowercase for comparison (matching backend)
        const normalizedAnswers: Record<number, string> = {};
        for (let i = 1; i <= 33; i++) {
            normalizedAnswers[i] = (answers[i] || 'no').toLowerCase();
        }

        // 1️⃣ Experience & Skills – 25 Points
        let experienceScore = 0;
        if ((normalizedAnswers[2] ?? '') === 'yes') {
            experienceScore += 15;
        }
        if ((normalizedAnswers[3] ?? '') === 'yes' && (normalizedAnswers[6] ?? '') === 'yes') {
            experienceScore += 10;
        } else if ((normalizedAnswers[3] ?? '') === 'yes') {
            experienceScore += 5;
        }
        totalScore += experienceScore;
        console.log('Category 1 (Experience):', experienceScore, '| Q2:', normalizedAnswers[2], 'Q3:', normalizedAnswers[3], 'Q6:', normalizedAnswers[6]);

        breakdown['Experience & Skills'] = {
            earned: experienceScore,
            total: 25,
            details: `Q2: ${normalizedAnswers[2]} | Q3+Q6: ${normalizedAnswers[3]} + ${normalizedAnswers[6]}`
        };

        // 2️⃣ Document Accuracy – 20 Points
        let documentScore = 0;
        if ((normalizedAnswers[7] ?? '') === 'yes') {
            documentScore += 15;
        }
        if ((normalizedAnswers[8] ?? '') === 'yes') {
            documentScore += 5;
        }
        totalScore += documentScore;
        console.log('Category 2 (Document):', documentScore);

        breakdown['Document Accuracy'] = {
            earned: documentScore,
            total: 20,
            details: `Q7: ${normalizedAnswers[7]} (15pts) | Q8: ${normalizedAnswers[8]} (5pts)`
        };

        // 3️⃣ Compliance & Background – 15 Points
        let complianceScore = 0;
        if ((normalizedAnswers[10] ?? '') === 'no') {
            complianceScore += 5;
        }
        if ((normalizedAnswers[11] ?? '') === 'no') {
            complianceScore += 5;
        }
        if ((normalizedAnswers[12] ?? '') === 'yes' || (normalizedAnswers[13] ?? '') === 'yes') {
            complianceScore += 5;
        }
        totalScore += complianceScore;
        console.log('Category 3 (Compliance):', complianceScore, '| Q10:', normalizedAnswers[10], 'Q11:', normalizedAnswers[11], 'Q12:', normalizedAnswers[12], 'Q13:', normalizedAnswers[13]);

        breakdown['Compliance & Background'] = {
            earned: complianceScore,
            total: 15,
            details: `Q10: ${normalizedAnswers[10]} | Q11: ${normalizedAnswers[11]} | Q12/Q13: ${normalizedAnswers[12]}/${normalizedAnswers[13]}`
        };

        // 4️⃣ Location & Availability – 15 Points
        let locationScore = 0;
        if ((normalizedAnswers[14] ?? '') === 'yes') {
            locationScore += 8;
        }
        if ((normalizedAnswers[15] ?? '') === 'yes') {
            locationScore += 3;
        }
        if ((normalizedAnswers[16] ?? '') === 'yes' || (normalizedAnswers[17] ?? '') === 'yes') {
            locationScore += 4;
        }
        totalScore += locationScore;
        console.log('Category 4 (Location):', locationScore, '| Q14:', normalizedAnswers[14], 'Q15:', normalizedAnswers[15], 'Q16:', normalizedAnswers[16], 'Q17:', normalizedAnswers[17]);

        breakdown['Location & Availability'] = {
            earned: locationScore,
            total: 15,
            details: `Q14: ${normalizedAnswers[14]} (8pts) | Q15: ${normalizedAnswers[15]} (3pts) | Q16/Q17: ${normalizedAnswers[16]}/${normalizedAnswers[17]} (4pts)`
        };

        // 5️⃣ Technology & Readiness – 10 Points
        let techScore = 0;
        if ((normalizedAnswers[21] ?? '') === 'yes') {
            techScore += 3;
        }
        if ((normalizedAnswers[22] ?? '') === 'yes') {
            techScore += 3;
        }
        if ((normalizedAnswers[23] ?? '') === 'yes' || (normalizedAnswers[24] ?? '') === 'yes') {
            techScore += 4;
        }
        totalScore += techScore;
        console.log('Category 5 (Technology):', techScore);

        breakdown['Technology & Readiness'] = {
            earned: techScore,
            total: 10,
            details: `Q21: ${normalizedAnswers[21]} (3pts) | Q22: ${normalizedAnswers[22]} (3pts) | Q23/Q24: ${normalizedAnswers[23]}/${normalizedAnswers[24]} (4pts)`
        };

        // 6️⃣ Verification & Consent – 10 Points
        let verificationScore = 0;
        if ((normalizedAnswers[25] ?? '') === 'yes' || (normalizedAnswers[26] ?? '') === 'yes') {
            verificationScore += 10;
        }
        totalScore += verificationScore;
        console.log('Category 6 (Verification):', verificationScore);

        breakdown['Verification & Consent'] = {
            earned: verificationScore,
            total: 10,
            details: `Q25/Q26: ${normalizedAnswers[25]}/${normalizedAnswers[26]} (10pts)`
        };

        // 7️⃣ Intent & Stability – 5 Points
        let intentScore = 0;
        if ((normalizedAnswers[31] ?? '') === 'no' && (normalizedAnswers[32] ?? '') === 'yes') {
            intentScore += 5;
        }
        totalScore += intentScore;
        console.log('Category 7 (Intent):', intentScore);

        breakdown['Intent & Stability'] = {
            earned: intentScore,
            total: 5,
            details: `Q31: ${normalizedAnswers[31]} (no) | Q32: ${normalizedAnswers[32]} (yes)`
        };

        // Determine decision
        let decision: 'GREEN' | 'AMBER' | 'RED' = 'RED';
        if (totalScore >= 80) {
            decision = 'GREEN';
        } else if (totalScore >= 65) {
            decision = 'AMBER';
        } else {
            decision = 'RED';
        }

        console.log('=== FINAL SCORE CALCULATION ===');
        console.log('Total Score:', totalScore);
        console.log('Decision:', decision);
        console.log('Breakdown:', JSON.stringify(breakdown, null, 2));

        return { score: totalScore, decision, breakdown };
    };

    const handleGreenlineSubmit = (selectedStatus?: 'pending' | 'accepted' | 'rejected' | 'shortlisted') => {
        // Check if all questions are answered
        const allAnswered = GREENLINE_MODULES.every(module =>
            module.questions.every((q: Question) => greenlineAnswers[q.id])
        );

        if (!allAnswered) {
            Alert.alert('Incomplete', 'Please answer all screening questions before submitting.');
            return;
        }

        const result = calculateResult(greenlineAnswers);

        // Use manual status if provided, otherwise infer from calculation
        const finalStatus = selectedStatus || (
            result.decision === 'RED' ? 'rejected' :
                result.decision === 'GREEN' ? 'accepted' : 'shortlisted'
        );

        setGreenlineResult({
            ...result,
            status: finalStatus
        });

        const decisionText = {
            'GREEN': 'Recommended (Pass)',
            'AMBER': 'Needs Review (Hold)',
            'RED': 'Rejected (Fail)'
        };

        Alert.alert(
            'Screening Complete',
            `Score: ${result.score}\nCalculated: ${decisionText[result.decision]}\nFinal Status: ${finalStatus.toUpperCase()}`,
            [{ text: 'OK', onPress: () => setShowGreenlineModal(false) }]
        );
    };



    const submitScreeningIfNeeded = async () => {
        if (subStatus === 'Interested in Greenline — following up with questions.' && greenlineResult) {
            try {
                // Build answers as object with answer1-answer32 keys AND as array
                // Backend validates for 'answers' array but then uses individual answer fields
                const answersArray: string[] = [];
                const answersObj: Record<string, string> = {};

                // Build both array (for validation) and object (for actual insert)
                for (let i = 1; i <= 33; i++) {
                    const ans = greenlineAnswers[i];
                    const value = ans ? ans.toLowerCase() : 'no';
                    answersArray.push(value);
                    answersObj[`answer${i}`] = value;
                }

                console.log('--- Submitting Greenline Screening ---');
                console.log('Answers Array Length:', answersArray.length);
                console.log('Answers Array:', JSON.stringify(answersArray));
                console.log('Individual Answers Object:', JSON.stringify(answersObj));
                console.log('Status:', greenlineResult.status);
                console.log('Score:', greenlineResult.score);

                // Debug: Show key answers
                console.log('DEBUG - Key Answers:');
                console.log('Q2 (exp):', answersObj['answer2']);
                console.log('Q3 (trailer):', answersObj['answer3']);
                console.log('Q6 (gvw):', answersObj['answer6']);
                console.log('Q10 (blacklist):', answersObj['answer10']);
                console.log('Q11 (accident):', answersObj['answer11']);
                console.log('Q14 (interview):', answersObj['answer14']);
                console.log('Q15 (medical):', answersObj['answer15']);
                console.log('Q31 (quit):', answersObj['answer31']);
                console.log('Q32 (commit):', answersObj['answer32']);

                const screeningParams = {
                    screened_by: user?.id || 0,
                    user_id: parseInt(leadData?.id || '0'),
                    unique_id: leadData?.tmid || leadData?.unique_id || '',
                    status: greenlineResult.status,
                    answers: answersArray, // Required for validation
                    ...answersObj, // Individual answer fields for insert
                    telecaller_remarks: remarks || '',
                    physical_interview_availability: physicalInterviewDate
                        ? physicalInterviewDate.toISOString().split('T')[0]
                        : null
                };

                console.log('Screening Payload Keys:', Object.keys(screeningParams));

                const screeningResponse = await matchmakingTelecallingApi.screening.submit(screeningParams as any);

                console.log('Screening Response:', JSON.stringify(screeningResponse, null, 2));

                if (screeningResponse.data?.status === false) {
                    console.warn('Screening submission returned false status');
                } else {
                    console.log('✅ Screening submitted successfully');
                }
            } catch (err: any) {
                console.error('❌ Error submitting screening:', err);
                console.error('Error details:', err.message);
                // We don't block the main feedback success even if screening fails
            }
        }
    };


    const handleSubmit = async () => {
        if (!mainStatus) {
            Alert.alert('Selection Required', 'Please select a call status.');
            return;
        }

        if ((mainStatus === 'connected' || mainStatus === 'not_connected' || mainStatus === 'callback') && !subStatus) {
            Alert.alert('Detail Required', `Please select a ${mainStatus.replace('_', ' ')} feedback.`);
            return;
        }


        if (subStatus === 'Interested in Greenline — following up with questions.' && !greenlineResult) {
            Alert.alert('Screening Required', 'Please complete the Greenline screening questionnaire.');
            setShowGreenlineModal(true);
            return;
        }

        if (subStatus === 'Update the Greenline - Physical Interview Availability.' && !physicalInterviewDate) {
            Alert.alert('Date Required', 'Please select a physical interview availability date.');
            setShowDatePicker(true);
            return;
        }

        if (callType === 'manual' && !isIvrCall && (mainStatus === 'connected' || mainStatus === 'callback') && !recording) {
            Alert.alert('Recording Required', 'Please attach a call recording for manual calls.');
            return;
        }

        try {
            setIsSubmitting(true);

            // Map status to API expected values
            const statusMap: Record<string, string> = {
                'connected': 'connected',
                'not_connected': 'not_connected',
                'callback': 'callback_later'
            };

            // Check if driver wants to connect with transporter
            const isDriverWantsTransporter = subStatus === 'Driver Wants to Connect with Trasnporter';

            if (isDriverWantsTransporter && !prefilledStatus) {
                // Store driver feedback in Redux
                dispatch(setDriverFeedback({
                    callHistoryId,
                    callLogId,
                    callStatus: statusMap[mainStatus] || mainStatus,
                    callFeedback: subStatus,
                    callRemarks: remarks,
                    matchStatus,
                    jobId: leadData?.job_id,
                    leadData
                }));

                // Show transporter card with complete transporter data
                // Handle both cases: when leadData has transporter fields (driver) or is the transporter itself
                const transporterData = {
                    id: leadData?.transporter_id || leadData?.user_id_transporter || leadData?.id,
                    transporter_name: leadData?.transporter_name || leadData?.name,
                    transporter_tm_id: leadData?.transporter_tm_id || leadData?.tm_user_id || leadData?.tmid,
                    transporter_mobile: leadData?.transporter_mobile || leadData?.mobile,
                    mobile: leadData?.transporter_mobile || leadData?.mobile,
                    tmid: leadData?.transporter_tm_id || leadData?.tm_user_id || leadData?.tmid,
                };

                dispatch(showTransporterCard(transporterData));

                Alert.alert('Success', 'Driver feedback saved. Now call the transporter.', [
                    { text: 'OK', onPress: () => navigation.goBack() }
                ]);
                return;
            }

            console.log('--- Feedback Submit Debug ---');
            console.log('callType:', callType, 'isIvrCall:', isIvrCall, 'callLogId:', callLogId, 'matchId:', matchId, 'callHistoryId:', callHistoryId);

            // Build valid IDs - check all possible sources, filter out 'undefined' strings
            const validCallLogId = callLogId && String(callLogId) !== 'undefined' ? String(callLogId) : null;
            const validMatchId = matchId && String(matchId) !== 'undefined' ? String(matchId) : null;
            const validCallHistoryId = callHistoryId && String(callHistoryId) !== 'undefined' ? String(callHistoryId) : null;
            // Determine the ID to use
            const finalId = validCallLogId || validCallHistoryId || validMatchId || jobBriefId;

            if (validCallLogId || isJobMatching || isJobBriefCall) {
                // Determine ID to send as string
                const targetId = String(validCallLogId || finalId || jobBriefId);

                // Build valid params for unified API
                const updateParams: any = {
                    id: targetId,
                    call_status: statusMap[mainStatus] || mainStatus,
                    call_feedback: subStatus || '',
                    call_feedbacks: subStatus || '',
                    call_remarks: remarks || '',
                    call_type: callType || 'ivr',
                    match_status: matchStatus || 'Pending',
                };

                // Only include call_recording if it's a real file (backend expects file type, not null)
                if (recording && typeof recording === 'object' && recording.uri) {
                    updateParams.call_recording = {
                        uri: recording.uri,
                        name: recording.name,
                        type: recording.type,
                    };
                }

                console.log('--- Unified Call Update Payload ---');
                console.log(JSON.stringify(updateParams, null, 2));

                const response = isJobBriefCall
                    ? await matchmakingTelecallingApi.jobBrief.updateManualCall(updateParams)
                    : await matchmakingTelecallingApi.jobMatching.updateManualCall(updateParams);

                console.log('--- Unified Call Update FULL Response ---');
                console.log('response.success:', response.success);
                console.log('response.data:', JSON.stringify(response.data, null, 2));

                // Handle failure
                if (!response.success || response.data?.success === false || response.data?.status === false) {
                    throw new Error(response.data?.message || 'Failed to submit feedback');
                }
            } else if (validCallHistoryId) {
                // Fallback: Update using callHistoryId (any call type)
                const response = await api.leads.updateManualCall({
                    id: validCallHistoryId!, // Non-null assertion since we are in the else if block
                    call_status: statusMap[mainStatus] || mainStatus,
                    call_feedback: subStatus || '',
                    call_remarks: remarks,
                    call_recording: recording,
                });

                if (response.data?.success === false) {
                    throw new Error(response.data.message || 'Failed to submit feedback');
                }
            } else {
                throw new Error(`Missing call ID. callType=${callType}, callLogId=${callLogId}, matchId=${matchId}, callHistoryId=${callHistoryId}`);
            }

            console.log('Applicant Feedback Submitted:', {
                leadId: leadData?.id,
                mainStatus,
                subStatus,
                remarks,
                callType,
                matchStatus,
                isJobMatching,
            });

            // Submit screening if Greenline option was selected
            await submitScreeningIfNeeded();

            // Update physical interview availability if selected
            if (subStatus === 'Update the Greenline - Physical Interview Availability.' && physicalInterviewDate) {
                try {
                    const availabilityStr = physicalInterviewDate.getFullYear() + '-' +
                        String(physicalInterviewDate.getMonth() + 1).padStart(2, '0') + '-' +
                        String(physicalInterviewDate.getDate()).padStart(2, '0') + ' ' +
                        String(physicalInterviewDate.getHours()).padStart(2, '0') + ':' +
                        String(physicalInterviewDate.getMinutes()).padStart(2, '0') + ':00';

                    await matchmakingTelecallingApi.screening.updateInterviewAvailability({
                        user_id: parseInt(leadData?.id || '0'),
                        physical_interview_availability: availabilityStr,
                    });
                    console.log('✅ Physical interview availability updated successfully');
                } catch (updateErr: any) {
                    console.error('❌ Error updating interview availability:', updateErr);
                }
            }

            // Clear Redux state after final submission if we were in "confirm" phase
            if (prefilledStatus) {
                console.log('Final submission complete, clearing Redux feedback state');
                dispatch(clearAllFeedback());
            }

            Alert.alert('Success', 'Applicant feedback submitted successfully.', [
                {
                    text: 'OK',
                    onPress: () => {
                        if (route.params?.returnRoute) {
                            navigation.navigate(route.params.returnRoute);
                        } else {
                            navigation.goBack();
                        }
                    }
                }
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to submit feedback. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleTripConsent = async () => {
        try {
            const consentParams = {
                mobile_number: leadData?.mobile || '',
                user_id: leadData?.user_id || leadData?.id || '',
                job_id: job_info?.id || leadData?.job_id || '',
                name: leadData?.name || '',
            };

            console.log('--- Submitting Driver Interview Trip Consent ---');
            console.log('Payload:', JSON.stringify(consentParams, null, 2));

            const response = await matchmakingTelecallingApi.interview.submitTripConsent(consentParams);

            console.log('Trip Consent Response:', JSON.stringify(response.data, null, 2));

            if (response.data?.status || response.data?.success) {
                Alert.alert('Success', 'Driver Interview Trip Consent has been recorded.');
            } else {
                console.warn('Trip consent API returned failure status:', response.data?.message);
                Alert.alert('Consent Warning', 'Physical interview details not found. Please schedule physical interview dates first.');
            }
        } catch (error: any) {
            console.error('❌ Error submitting trip consent:', error);
            // Non-blocking error
        }
    };

    const renderRadioItem = (label: string, isSelected: boolean, onPress: () => void, color: string) => (
        <TouchableOpacity key={label} style={styles.radioCard} onPress={() => {
            onPress();
            // Auto-open Greenline modal when this option is selected
            if (label === 'Interested in Greenline — following up with questions.') {
                fetchDriverProfile();
                setTimeout(() => setShowGreenlineModal(true), 200);
            } else if (label === 'Update the Greenline - Physical Interview Availability.') {
                setShowDatePicker(true);
            } else if (label === 'Driver Interview Trip Consent') {
                handleTripConsent();
            }
        }}>
            <View style={[styles.radioCircle, isSelected && { borderColor: color }]}>
                {isSelected && <View style={[styles.radioInner, { backgroundColor: color }]} />}
            </View>
            <Text style={[styles.radioLabel, isSelected && { color, fontWeight: '700' }]}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            <View style={styles.header}>
                <View style={styles.headerInner}>
                    <View style={styles.headerIconBox}>
                        <FontAwesome6 name="user-check" size={24} color={Colors.primary} iconStyle="solid" />
                    </View>
                    <View style={{ marginLeft: 12, flex: 1 }}>
                        <Text style={styles.headerTitle}>Applicant Feedback</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
                            <Text style={styles.headerSubtitle} numberOfLines={1}>Applicant: {leadData?.name || 'Unknown'}</Text>
                            <TouchableOpacity
                                style={styles.viewProfileBtn}
                                onPress={() => navigation.navigate('DriverProfile', { driverData: leadData })}
                            >
                                <Ionicons name="eye" size={14} color={Colors.primary} />
                                <Text style={styles.viewProfileText}>View Profile</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                <Text style={styles.sectionHeader}>Call Status</Text>

                {STATUS_OPTIONS.map(opt => (
                    <View key={opt.id}>
                        <TouchableOpacity
                            style={[
                                styles.mainStatusCard,
                                { backgroundColor: opt.bgColor, borderColor: opt.borderColor },
                                mainStatus === opt.id && { borderWidth: 2 }
                            ]}
                            onPress={() => {
                                setMainStatus(opt.id);
                                setSubStatus(null);
                            }}
                        >
                            <View style={[styles.mainRadioCircle, { borderColor: opt.color }]}>
                                {mainStatus === opt.id && <Ionicons name="checkmark-circle" size={20} color={opt.color} />}
                            </View>
                            <Text style={[styles.mainStatusLabel, { color: opt.color }]}>{opt.label}</Text>
                        </TouchableOpacity>

                        {/* Sub Options */}
                        {mainStatus === opt.id && opt.id === 'connected' && (
                            <View style={styles.subList}>
                                <Text style={[styles.subHeading, { color: opt.color }]}>Connected Feedback</Text>
                                {CONNECTED_SUB_OPTIONS.map(sub =>
                                    renderRadioItem(sub, subStatus === sub, () => setSubStatus(sub), opt.color)
                                )}
                            </View>
                        )}

                        {mainStatus === opt.id && opt.id === 'not_connected' && (
                            <View style={styles.subList}>
                                <Text style={[styles.subHeading, { color: opt.color }]}>Not Connected Reason</Text>
                                {NOT_CONNECTED_SUB_OPTIONS.map(sub =>
                                    renderRadioItem(sub, subStatus === sub, () => setSubStatus(sub), opt.color)
                                )}
                            </View>
                        )}

                        {mainStatus === opt.id && opt.id === 'callback' && (
                            <View style={styles.subList}>
                                <Text style={[styles.subHeading, { color: opt.color }]}>Callback Reason</Text>
                                {CALLBACK_OPTIONS.map(sub =>
                                    renderRadioItem(sub, subStatus === sub, () => setSubStatus(sub), opt.color)
                                )}
                            </View>
                        )}
                    </View>
                ))}

                {/* Match Status Section - Only for Job Matching */}
                {isJobMatching && mainStatus === 'connected' && (
                    <View style={styles.matchStatusSection}>
                        <Text style={styles.sectionHeader}>Match Status</Text>
                        <View style={styles.matchStatusGrid}>
                            {MATCH_STATUS_OPTIONS.map(status => (
                                <TouchableOpacity
                                    key={status}
                                    style={[
                                        styles.matchStatusChip,
                                        matchStatus === status && styles.matchStatusChipActive
                                    ]}
                                    onPress={() => setMatchStatus(status)}
                                >
                                    <Text style={[
                                        styles.matchStatusChipText,
                                        matchStatus === status && styles.matchStatusChipTextActive
                                    ]}>
                                        {status}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}

                {/* Job Info Display - Only for Job Matching */}
                {isJobMatching && leadData?.job_title && (
                    <View style={styles.jobInfoCard}>
                        <View style={styles.jobInfoHeader}>
                            <Ionicons name="briefcase" size={18} color="#3B82F6" />
                            <Text style={styles.jobInfoTitle}>Job Details</Text>
                        </View>
                        <View style={styles.jobInfoRow}>
                            <Text style={styles.jobInfoLabel}>Job:</Text>
                            <Text style={styles.jobInfoValue}>{leadData.job_title}</Text>
                        </View>
                        <View style={styles.jobInfoRow}>
                            <Text style={styles.jobInfoLabel}>Job ID:</Text>
                            <Text style={styles.jobInfoValue}>{leadData.job_id}</Text>
                        </View>
                        <View style={styles.jobInfoRow}>
                            <Text style={styles.jobInfoLabel}>Transporter:</Text>
                            <Text style={styles.jobInfoValue}>{leadData.transporter_name}</Text>
                        </View>
                    </View>
                )}

                {/* Remarks Section */}
                <View style={styles.remarksSection}>
                    <Text style={styles.sectionHeader}>Additional Remarks</Text>
                    <TextInput
                        style={styles.remarksInput}
                        placeholder="Add some details about the applicant..."
                        placeholderTextColor="#94A3B8"
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                        value={remarks}
                        onChangeText={setRemarks}
                    />
                </View>

                {/* Call Recording Section - Only for manual calls */}
                {/* Call Recording Section - Only for manual calls and NOT for not_connected */}
                {callType === 'manual' && !isIvrCall && mainStatus !== 'not_connected' && (
                    <View style={styles.uploadSection}>
                        <View style={styles.uploadHorizontal}>
                            <Ionicons name="mic-outline" size={18} color={Colors.primary} />
                            <Text style={styles.uploadTitle}>Call Recording</Text>
                            <View style={styles.optionalBadge}><Text style={styles.optionalText}>Optional</Text></View>
                        </View>

                        {recording ? (
                            <View style={styles.recordingInfo}>
                                <Ionicons name="musical-notes" size={20} color={Colors.primary} />
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={styles.recordingName} numberOfLines={1}>{recording.name}</Text>
                                    <Text style={styles.recordingSize}>{recording.size}</Text>
                                </View>
                                <TouchableOpacity onPress={() => setRecording(null)}>
                                    <Ionicons name="close-circle" size={24} color="#EF4444" />
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity style={styles.uploadBtn} onPress={handleUploadRecording}>
                                <View style={styles.uploadIconCircle}>
                                    <Ionicons name="cloud-upload" size={24} color="#FFFFFF" />
                                </View>
                                <Text style={styles.uploadBtnText}>Upload Call Recording</Text>
                                <Text style={styles.uploadSubText}>Select from Device Storage</Text>
                                <Text style={styles.uploadLimitText}>Tap to select audio file (Max 50MB)</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Footer Action */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.submitBtn, isSubmitting && { opacity: 0.8 }]}
                    onPress={handleSubmit}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                        <>
                            <Text style={styles.submitBtnText}>Submit Applicant Feedback</Text>
                            <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
                        </>
                    )}
                </TouchableOpacity>
            </View>

            {/* Greenline Screening Modal */}
            {showGreenlineModal && (
                <Modal
                    visible={showGreenlineModal}
                    animationType="slide"
                    transparent={true}
                    onRequestClose={() => setShowGreenlineModal(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.sheetContainer}>
                            <View style={styles.sheetHeader}>
                                <View style={{ flex: 1 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: 10 }}>
                                        <View>
                                            <Text style={styles.sheetTitle}>Greenline Screening</Text>
                                            <Text style={styles.sheetSubtitle}>प्रश्नावली (Screening Questionnaire)</Text>
                                        </View>
                                        <TouchableOpacity
                                            style={styles.viewProfileBtn}
                                            onPress={() => navigation.navigate('DriverProfile', { driverData: leadData })}
                                        >
                                            <Ionicons name="eye" size={14} color={Colors.primary} />
                                            <Text style={styles.viewProfileText}>View Profile</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                                <TouchableOpacity onPress={() => setShowGreenlineModal(false)} style={styles.closeBtn}>
                                    <Ionicons name="close" size={24} color="#64748B" />
                                </TouchableOpacity>
                            </View>

                            <ScrollView style={styles.sheetScroll} showsVerticalScrollIndicator={false}>
                                {GREENLINE_MODULES.map((module) => (
                                    <View key={module.id} style={styles.moduleSection}>
                                        <View style={styles.moduleHeader}>
                                            <Text style={styles.moduleTitle}>{module.title}</Text>
                                        </View>

                                        {module.questions.map((q) => (
                                            <View key={q.id} style={styles.questionItem}>
                                                <Text style={styles.questionText}>{q.text}</Text>

                                                <View style={styles.optionsRow}>
                                                    {(q.options || ['Yes', 'No']).map(opt => {
                                                        const isSelected = greenlineAnswers[q.id] === opt;
                                                        let dynamicStyle = {};
                                                        if (isSelected) {
                                                            if (opt === 'Yes') dynamicStyle = styles.optionBtnYes;
                                                            else if (opt === 'No') dynamicStyle = styles.optionBtnNo;
                                                            else if (opt === 'Maybe') dynamicStyle = styles.optionBtnMaybe;
                                                        }

                                                        return (
                                                            <TouchableOpacity
                                                                key={opt}
                                                                style={[styles.optionBtn, dynamicStyle]}
                                                                onPress={() => setGreenlineAnswers({ ...greenlineAnswers, [q.id]: opt as any })}
                                                            >
                                                                <Text style={[styles.optionText, isSelected && styles.optionTextActive]}>{opt}</Text>
                                                            </TouchableOpacity>
                                                        );
                                                    })}
                                                </View>

                                                {/* Driver Info Display */}
                                                {isLoadingProfile ? (
                                                    q.id === 1 && <ActivityIndicator size="small" color={Colors.primary} style={{ marginTop: 10 }} />
                                                ) : driverProfile ? (
                                                    <View style={styles.driverDataContainer}>
                                                        {q.id === 1 && (
                                                            <>
                                                                <View style={styles.infoRow}>
                                                                    <Text style={styles.infoLabel}>Driver Name:</Text>
                                                                    <Text style={styles.infoValue}>{driverProfile.name || 'N/A'}</Text>
                                                                </View>
                                                                <View style={styles.infoRow}>
                                                                    <Text style={styles.infoLabel}>License Number:</Text>
                                                                    <Text style={styles.infoValue}>{driverProfile.License_Number || 'N/A'}</Text>
                                                                </View>
                                                                <View style={styles.infoRow}>
                                                                    <Text style={styles.infoLabel}>Expiry Date of License:</Text>
                                                                    <Text style={styles.infoValue}>{driverProfile.Expiry_date_of_License || 'N/A'}</Text>
                                                                </View>
                                                                {(() => {
                                                                    const ageStr = calculateAge(driverProfile.DOB);
                                                                    const ageValue = parseInt(ageStr);
                                                                    const isUnder25 = !isNaN(ageValue) && ageValue < 25;
                                                                    return (
                                                                        <View style={styles.infoRow}>
                                                                            <Text style={styles.infoLabel}>Date of Birth:</Text>
                                                                            <Text style={[styles.infoValue, isUnder25 && { color: '#EF4444', fontWeight: '900' }]}>
                                                                                {formatDate(driverProfile.DOB)} ({ageStr})
                                                                            </Text>
                                                                        </View>
                                                                    );
                                                                })()}
                                                                {driverProfile.Driving_License && (
                                                                    <View style={styles.imageWrapper}>
                                                                        <Text style={styles.imageLabel}>Driving License Front:</Text>
                                                                        <Image
                                                                            source={{ uri: `${API_CONFIG.IMAGE_BASE_URL}${driverProfile.Driving_License}` }}
                                                                            style={styles.documentImage}
                                                                            resizeMode="contain"
                                                                        />
                                                                    </View>
                                                                )}
                                                                {driverProfile.Driving_License_Back && (
                                                                    <View style={styles.imageWrapper}>
                                                                        <Text style={styles.imageLabel}>Driving License Back:</Text>
                                                                        <Image
                                                                            source={{ uri: `${API_CONFIG.IMAGE_BASE_URL}${driverProfile.Driving_License_Back}` }}
                                                                            style={styles.documentImage}
                                                                            resizeMode="contain"
                                                                        />
                                                                    </View>
                                                                )}
                                                            </>
                                                        )}
                                                        {q.id === 2 && (
                                                            <>
                                                                <View style={styles.infoRow}>
                                                                    <Text style={styles.infoLabel}>Experience:</Text>
                                                                    <Text style={styles.infoValue}>{driverProfile.Driving_Experience || 'N/A'} Years</Text>
                                                                </View>
                                                            </>
                                                        )}
                                                        {q.id === 3 && (
                                                            <View style={styles.chipsContainer}>
                                                                <Text style={[styles.infoLabel, { marginBottom: 8, width: '100%' }]}>Vehicle Types:</Text>
                                                                <View style={styles.chipsRow}>
                                                                    {driverProfile.vehicle_type_names && driverProfile.vehicle_type_names.length > 0
                                                                        ? driverProfile.vehicle_type_names.map((name: string, index: number) => (
                                                                            <View key={index} style={styles.typeChip}>
                                                                                <Text style={styles.typeChipText}>{name.trim()}</Text>
                                                                            </View>
                                                                        ))
                                                                        : <Text style={styles.infoValue}>N/A</Text>
                                                                    }
                                                                </View>
                                                            </View>
                                                        )}
                                                        {(q.id === 7 || q.id === 8) && (
                                                            <>
                                                                {q.id === 7 && driverProfile.Father_Name && (
                                                                    <View style={styles.infoRow}>
                                                                        <Text style={styles.infoLabel}>Father's Name:</Text>
                                                                        <Text style={styles.infoValue}>{driverProfile.Father_Name}</Text>
                                                                    </View>
                                                                )}
                                                                {driverProfile.PAN_Image && (
                                                                    <View style={styles.imageWrapper}>
                                                                        <Text style={styles.imageLabel}>PAN Card Image:</Text>
                                                                        <Image
                                                                            source={{ uri: `${API_CONFIG.IMAGE_BASE_URL}${driverProfile.PAN_Image}` }}
                                                                            style={styles.documentImage}
                                                                            resizeMode="contain"
                                                                        />
                                                                    </View>
                                                                )}
                                                            </>
                                                        )}
                                                        {(q.id === 25) && (
                                                            <View style={styles.chipsContainer}>
                                                                <Text style={[styles.infoLabel, { marginBottom: 8, width: '100%' }]}>Verification Status:</Text>
                                                                <View style={styles.chipsRow}>
                                                                    {verificationData ? (
                                                                        <>
                                                                            {[
                                                                                { label: 'Court', status: verificationData.court_verification },
                                                                                { label: 'DL', status: verificationData.dl_verification },
                                                                                { label: 'PAN', status: verificationData.pan_verification },
                                                                                { label: 'Face Match', status: verificationData.face_match_verification },
                                                                                { label: 'DAV', status: verificationData.dav_verification },
                                                                            ].map((item, index) => {
                                                                                const styles_v = getVerificationStyles(item.status);
                                                                                return (
                                                                                    <View key={index} style={[styles.typeChip, { backgroundColor: styles_v.bg, borderColor: styles_v.border }]}>
                                                                                        <Text style={[styles.typeChipText, { color: styles_v.text }]}>
                                                                                            {item.label}: {item.status || 'N/A'}
                                                                                        </Text>
                                                                                    </View>
                                                                                );
                                                                            })}
                                                                        </>
                                                                    ) : (
                                                                        <Text style={styles.infoValue}>No verification data available</Text>
                                                                    )}
                                                                </View>
                                                            </View>
                                                        )}
                                                    </View>
                                                ) : null}
                                            </View>
                                        ))}
                                    </View>
                                ))}

                                {/* Calculate and show score after all questions are answered */}
                                {(() => {
                                    const allAnswered = GREENLINE_MODULES.every(module =>
                                        module.questions.every((q: Question) => greenlineAnswers[q.id])
                                    );

                                    if (allAnswered) {
                                        const result = calculateResult(greenlineAnswers);

                                        return (
                                            <View style={styles.scoreBreakdownContainer}>
                                                <View style={[styles.scoreHeader, {
                                                    backgroundColor: result.decision === 'GREEN' ? '#DCFCE7' :
                                                        result.decision === 'AMBER' ? '#FEF3C7' : '#FEE2E2'
                                                }]}>
                                                    <View>
                                                        <Text style={styles.scoreLabel}>Screening Score</Text>
                                                        <Text style={[styles.scoreValue, {
                                                            color: result.decision === 'GREEN' ? '#16A34A' :
                                                                result.decision === 'AMBER' ? '#D97706' : '#DC2626'
                                                        }]}>{result.score}/100</Text>
                                                    </View>
                                                    <View style={styles.scoreStatusContainer}>
                                                        <Text style={styles.scoreStatusLabel}>Status</Text>
                                                        <Text style={[styles.scoreStatusValue, {
                                                            color: result.decision === 'GREEN' ? '#16A34A' :
                                                                result.decision === 'AMBER' ? '#D97706' : '#DC2626'
                                                        }]}>
                                                            {result.decision === 'GREEN' ? 'Recommended' :
                                                                result.decision === 'AMBER' ? 'Hold/Review' : 'Reject'}
                                                        </Text>
                                                    </View>
                                                </View>

                                                <View style={styles.breakdownSection}>
                                                    <Text style={styles.breakdownTitle}>Scoring Breakdown</Text>
                                                    {Object.entries(result.breakdown).map(([category, data]) => (
                                                        <View key={category} style={styles.breakdownItem}>
                                                            <View style={styles.breakdownHeader}>
                                                                <Text style={styles.breakdownCategory}>{category}</Text>
                                                                <Text style={styles.breakdownScore}>{data.earned}/{data.total}</Text>
                                                            </View>
                                                            <Text style={styles.breakdownDetails}>{data.details}</Text>
                                                        </View>
                                                    ))}
                                                </View>

                                                <View style={styles.criteriaSection}>
                                                    <Text style={styles.criteriaTitle}>Decision Matrix</Text>
                                                    <Text style={styles.criteriaText}>🟢 80-100: Recommended for Final Round</Text>
                                                    <Text style={styles.criteriaText}>🟠 65-79: Hold / Re-verify / Manager Review</Text>
                                                    <Text style={styles.criteriaText}>🔴 &lt; 65: Reject</Text>
                                                </View>

                                                {/* Status Action Buttons */}
                                                <View style={styles.statusButtonsContainer}>
                                                    <Text style={styles.statusButtonsTitle}>Select Final Status</Text>
                                                    <View style={styles.statusButtonsRow}>
                                                        <TouchableOpacity
                                                            style={[styles.statusButton, styles.acceptedButton]}
                                                            onPress={() => handleGreenlineSubmit('accepted')}
                                                        >
                                                            {/* <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" /> */}
                                                            <Text style={styles.statusButtonText}>Accepted</Text>
                                                        </TouchableOpacity>
                                                        <TouchableOpacity
                                                            style={[styles.statusButton, styles.shortlistedButton]}
                                                            onPress={() => handleGreenlineSubmit('shortlisted')}
                                                        >
                                                            {/* <Ionicons name="star" size={20} color="#FFFFFF" /> */}
                                                            <Text style={styles.statusButtonText}>Shortlisted</Text>
                                                        </TouchableOpacity>
                                                        <TouchableOpacity
                                                            style={[styles.statusButton, styles.rejectedButton]}
                                                            onPress={() => handleGreenlineSubmit('rejected')}
                                                        >
                                                            {/* <Ionicons name="close-circle" size={20} color="#FFFFFF" /> */}
                                                            <Text style={styles.statusButtonText}>Rejected</Text>
                                                        </TouchableOpacity>
                                                    </View>
                                                </View>
                                            </View>
                                        );
                                    }
                                    return null;
                                })()}

                                <View style={{ height: 40 }} />
                            </ScrollView>

                            {/* Physical Interview Availability Input */}
                            <View style={{ paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1, borderTopColor: '#E2E8F0', backgroundColor: '#FFFFFF' }}>
                                <Text style={{ fontSize: 12, fontWeight: '800', color: '#94A3B8', letterSpacing: 0.5, marginBottom: 8, textTransform: 'uppercase' }}>
                                    Physical Interview Availability
                                </Text>
                                <TouchableOpacity
                                    style={{
                                        borderWidth: 1,
                                        borderColor: '#E2E8F0',
                                        borderRadius: 8,
                                        padding: 12,
                                        backgroundColor: '#F8FAFC',
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                    }}
                                    onPress={() => setShowDatePicker(true)}
                                >
                                    <Text style={{
                                        fontSize: 14,
                                        color: physicalInterviewDate ? '#0F172A' : '#94A3B8',
                                        fontWeight: physicalInterviewDate ? '600' : '500',
                                    }}>
                                        {physicalInterviewDate
                                            ? physicalInterviewDate.toLocaleString('en-IN', {
                                                year: 'numeric',
                                                month: '2-digit',
                                                day: '2-digit',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })
                                            : 'Select Date & Time'}
                                    </Text>
                                    <Ionicons name="calendar" size={18} color="#3B82F6" />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.sheetFooter}>
                                <TouchableOpacity
                                    style={[
                                        styles.sheetSubmitBtn,
                                        !GREENLINE_MODULES.every(module =>
                                            module.questions.every((q: Question) => greenlineAnswers[q.id])
                                        ) && { opacity: 0.5 }
                                    ]}
                                    onPress={() => handleGreenlineSubmit()}
                                    disabled={!GREENLINE_MODULES.every(module =>
                                        module.questions.every((q: Question) => greenlineAnswers[q.id])
                                    )}
                                >
                                    <Text style={styles.sheetSubmitBtnText}>
                                        {GREENLINE_MODULES.every(module =>
                                            module.questions.every((q: Question) => greenlineAnswers[q.id])
                                        ) ? 'Complete Screening' : 'Answer All Questions First'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            )}

            {/* Date Time Picker Modal */}
            {showDatePicker && (
                <Modal
                    visible={showDatePicker}
                    transparent
                    animationType="slide"
                    onRequestClose={() => setShowDatePicker(false)}
                >
                    <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' }}>
                        <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingVertical: 20 }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <Text style={{ fontSize: 18, fontWeight: '700', color: '#0F172A' }}>Select Date & Time</Text>
                                <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                                    <Ionicons name="close" size={24} color="#64748B" />
                                </TouchableOpacity>
                            </View>
                            {Platform.OS === 'ios' ? (
                                <DateTimePicker
                                    value={physicalInterviewDate || new Date()}
                                    mode="datetime"
                                    display="spinner"
                                    onChange={(event: any, selectedDate: any) => {
                                        if (selectedDate) {
                                            setPhysicalInterviewDate(selectedDate);
                                        }
                                    }}
                                />
                            ) : (
                                <View style={{ alignItems: 'center', paddingVertical: 16 }}>
                                    <Ionicons name="calendar" size={48} color="#3B82F6" />
                                    <Text style={{ fontSize: 14, color: '#64748B', marginTop: 12, textAlign: 'center' }}>
                                        {physicalInterviewDate
                                            ? physicalInterviewDate.toLocaleString('en-IN', {
                                                day: '2-digit', month: 'short', year: 'numeric',
                                                hour: '2-digit', minute: '2-digit'
                                            })
                                            : 'No date selected yet'}
                                    </Text>
                                    <TouchableOpacity
                                        style={{ marginTop: 16, backgroundColor: '#EFF6FF', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: '#DBEAFE' }}
                                        onPress={() => {
                                            // Show native date picker first
                                            setShowDatePicker(false);
                                            setTimeout(() => {
                                                setDatePickerStep('date');
                                                setShowNativeDatePicker(true);
                                            }, 300);
                                        }}
                                    >
                                        <Text style={{ fontSize: 14, fontWeight: '700', color: '#3B82F6' }}>
                                            {physicalInterviewDate ? 'Change Date & Time' : 'Pick Date & Time'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                            <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
                                <TouchableOpacity
                                    style={{ flex: 1, paddingVertical: 12, borderRadius: 8, backgroundColor: '#F1F5F9', alignItems: 'center' }}
                                    onPress={() => setShowDatePicker(false)}
                                >
                                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#64748B' }}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={{ flex: 1, paddingVertical: 12, borderRadius: 8, backgroundColor: '#3B82F6', alignItems: 'center' }}
                                    onPress={() => setShowDatePicker(false)}
                                >
                                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>Confirm</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            )}
            {/* Native Android Date/Time Picker (shown outside modal) */}
            {showNativeDatePicker && Platform.OS === 'android' && (
                <DateTimePicker
                    value={physicalInterviewDate || new Date()}
                    mode={datePickerStep}
                    display="default"
                    onChange={(event: any, selectedDate: any) => {
                        if (event.type === 'dismissed') {
                            setShowNativeDatePicker(false);
                            setShowDatePicker(true);
                            return;
                        }
                        if (selectedDate) {
                            setPhysicalInterviewDate(selectedDate);
                            if (datePickerStep === 'date') {
                                // After date is picked, show time picker
                                setShowNativeDatePicker(false);
                                setTimeout(() => {
                                    setDatePickerStep('time');
                                    setShowNativeDatePicker(true);
                                }, 300);
                            } else {
                                // After time is picked, close and show modal with result
                                setShowNativeDatePicker(false);
                                setShowDatePicker(true);
                            }
                        }
                    }}
                />
            )}

            {/* Greenline Score Badge if available */}
            {greenlineResult && (
                <View style={[styles.resultBadge, {
                    backgroundColor: greenlineResult.decision === 'GREEN' ? '#DCFCE7' :
                        greenlineResult.decision === 'AMBER' ? '#FEF3C7' : '#FEE2E2',
                    position: 'absolute',
                    bottom: 90,
                    left: 20,
                    right: 20,
                }]}>
                    <Ionicons
                        name={greenlineResult.decision === 'GREEN' ? 'checkmark-circle' :
                            greenlineResult.decision === 'AMBER' ? 'alert-circle' : 'close-circle'}
                        size={20}
                        color={greenlineResult.decision === 'GREEN' ? '#16A34A' :
                            greenlineResult.decision === 'AMBER' ? '#D97706' : '#DC2626'}
                    />
                    <Text style={[styles.resultText, {
                        color: greenlineResult.decision === 'GREEN' ? '#16A34A' :
                            greenlineResult.decision === 'AMBER' ? '#D97706' : '#DC2626'
                    }]}>
                        Greenline: {greenlineResult.score} pts ({greenlineResult.decision})
                    </Text>
                    <TouchableOpacity onPress={() => setShowGreenlineModal(true)}>
                        <Text style={styles.editRetake}>Retake</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Recordings List Modal */}
            <Modal
                visible={showRecordingsModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowRecordingsModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.sheetContainer}>
                        <View style={styles.sheetHeader}>
                            <View>
                                <Text style={styles.sheetTitle}>Select Call Recording</Text>
                                <Text style={styles.sheetSubtitle}>Pick a file from internal storage</Text>
                            </View>
                            <TouchableOpacity onPress={() => setShowRecordingsModal(false)} style={styles.closeBtn}>
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                            <View style={styles.searchContainer}>
                                <Ionicons name="search" size={18} color="#94A3B8" />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Search by name or folder..."
                                    value={recordingSearchQuery}
                                    onChangeText={setRecordingSearchQuery}
                                    placeholderTextColor="#94A3B8"
                                />
                                {recordingSearchQuery.length > 0 && (
                                    <TouchableOpacity onPress={() => setRecordingSearchQuery('')}>
                                        <Ionicons name="close-circle" size={18} color="#94A3B8" />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>

                        {isLoadingRecordings ? (
                            <View style={{ padding: 40, alignItems: 'center' }}>
                                <ActivityIndicator color={Colors.primary} size="large" />
                                <Text style={{ marginTop: 12, color: '#64748B' }}>Searching for recordings...</Text>
                            </View>
                        ) : (
                            <FlatList
                                data={filteredRecordings}
                                keyExtractor={(item, index) => `${item.path}-${index}`}
                                contentContainerStyle={{ padding: 12 }}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.recordingItem}
                                        onPress={() => handleSelectRecording(item)}
                                    >
                                        <View style={styles.recordingItemIcon}>
                                            <Ionicons name="mic" size={20} color={Colors.primary} />
                                        </View>
                                        <View style={{ flex: 1, marginLeft: 12 }}>
                                            <Text style={styles.recordingItemTitle} numberOfLines={1}>{item.title || 'Unknown'}</Text>
                                            <Text style={styles.recordingItemFolder} numberOfLines={1}>{item.folder || 'Root'}</Text>
                                        </View>
                                        <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                                    </TouchableOpacity>
                                )}
                                ListEmptyComponent={() => (
                                    <View style={{ padding: 40, alignItems: 'center' }}>
                                        <Ionicons name="musical-notes-outline" size={48} color="#E2E8F0" />
                                        <Text style={{ marginTop: 12, color: '#94A3B8', textAlign: 'center' }}>
                                            No recordings found matching your search.
                                        </Text>
                                    </View>
                                )}
                            />
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF'
    },
    header: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        backgroundColor: '#F8FAFC'
    },
    headerInner: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    headerIconBox: {
        width: 50,
        height: 50,
        borderRadius: 14,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#DBEAFE'
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1E293B'
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '600',
        flex: 1
    },
    viewProfileBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#DBEAFE',
        gap: 4
    },
    viewProfileText: {
        fontSize: 11,
        fontWeight: '800',
        color: Colors.primary
    },
    scrollContent: {
        padding: 20
    },
    sectionHeader: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 16,
        marginTop: 10
    },
    mainStatusCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 12,
        backgroundColor: '#FFFFFF'
    },
    mainRadioCircle: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },
    mainStatusLabel: {
        fontSize: 15,
        fontWeight: '700'
    },
    subList: {
        marginLeft: 12,
        marginBottom: 20,
        paddingLeft: 12,
        borderLeftWidth: 1,
        borderLeftColor: '#E2E8F0'
    },
    subHeading: {
        fontSize: 13,
        fontWeight: '700',
        marginBottom: 10,
        marginTop: 4
    },
    radioCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        marginBottom: 6,
        borderWidth: 1,
        borderColor: '#F1F5F9'
    },
    radioCircle: {
        width: 18,
        height: 18,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#CBD5E1',
        marginRight: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },
    radioInner: {
        width: 8,
        height: 8,
        borderRadius: 4
    },
    radioLabel: {
        fontSize: 13,
        fontWeight: '500',
        color: '#475569',
        flex: 1
    },
    remarksSection: {
        marginTop: 10,
        marginBottom: 20
    },
    remarksInput: {
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 14,
        fontSize: 14,
        color: '#1E293B',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        minHeight: 120,
        marginTop: 8
    },
    footer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        backgroundColor: '#FFFFFF'
    },
    submitBtn: {
        backgroundColor: Colors.primary,
        borderRadius: 16,
        height: 54,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4
    },
    submitBtnText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '800'
    },
    matchStatusSection: {
        marginTop: 20,
        marginBottom: 10,
    },
    matchStatusGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    matchStatusChip: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        backgroundColor: '#FFFFFF',
    },
    matchStatusChipActive: {
        backgroundColor: '#DBEAFE',
        borderColor: '#3B82F6',
    },
    matchStatusChipText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
    },
    matchStatusChipTextActive: {
        color: '#2563EB',
        fontWeight: '700',
    },
    jobInfoCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 16,
        marginTop: 20,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    jobInfoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    jobInfoTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: '#0F172A',
    },
    jobInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    jobInfoLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
    },
    jobInfoValue: {
        fontSize: 13,
        fontWeight: '700',
        color: '#0F172A',
        flex: 1,
        textAlign: 'right',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end'
    },
    sheetContainer: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: SCREEN_HEIGHT * 0.9,
    },
    sheetHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9'
    },
    sheetTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1E293B'
    },
    sheetSubtitle: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '600'
    },
    closeBtn: {
        padding: 8,
        backgroundColor: '#F8FAFC',
        borderRadius: 20
    },
    sheetScroll: {
        padding: 20
    },
    moduleSection: {
        marginBottom: 24
    },
    moduleHeader: {
        backgroundColor: '#F1F5F9',
        padding: 10,
        borderRadius: 10,
        marginBottom: 16
    },
    moduleTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: '#334155'
    },
    questionItem: {
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        paddingBottom: 16
    },
    questionText: {
        fontSize: 14,
        color: '#1E293B',
        lineHeight: 20,
        marginBottom: 12,
        fontWeight: '600'
    },
    optionsRow: {
        flexDirection: 'row',
        gap: 12
    },
    optionBtn: {
        flex: 1,
        height: 40,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF'
    },
    optionBtnYes: {
        backgroundColor: '#DCFCE7',
        borderColor: '#10B981'
    },
    optionBtnNo: {
        backgroundColor: '#FEE2E2',
        borderColor: '#EF4444'
    },
    optionBtnMaybe: {
        backgroundColor: '#FEF3C7',
        borderColor: '#F59E0B'
    },
    optionText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#64748B'
    },
    optionTextActive: {
        color: '#0F172A'
    },
    sheetFooter: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9'
    },
    sheetSubmitBtn: {
        backgroundColor: Colors.primary,
        height: 54,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4
    },
    sheetSubmitBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '800'
    },
    resultBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 14,
        gap: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    resultText: {
        flex: 1,
        fontSize: 14,
        fontWeight: '700'
    },
    editRetake: {
        fontSize: 12,
        fontWeight: '800',
        color: Colors.primary,
        textDecorationLine: 'underline'
    },
    driverDataContainer: {
        marginTop: 12,
        padding: 12,
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    infoRow: {
        flexDirection: 'row',
        marginBottom: 8,
        alignItems: 'center',
    },
    infoLabel: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '600',
        width: 100,
    },
    infoValue: {
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '700',
        flex: 1,
    },
    imageWrapper: {
        marginTop: 8,
    },
    imageLabel: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '700',
        marginBottom: 6,
    },
    documentImage: {
        width: '100%',
        height: 200,
        borderRadius: 8,
        backgroundColor: '#F1F5F9',
    },
    chipsContainer: {
        marginTop: 10,
    },
    chipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    typeChip: {
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    typeChipText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3B82F6',
    },
    // Score Breakdown Styles
    scoreBreakdownContainer: {
        marginBottom: 20,
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    scoreHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
    },
    scoreLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#64748B',
        marginBottom: 4,
    },
    scoreValue: {
        fontSize: 32,
        fontWeight: '800',
    },
    scoreStatusContainer: {
        alignItems: 'flex-end',
    },
    scoreStatusLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#64748B',
        marginBottom: 4,
    },
    scoreStatusValue: {
        fontSize: 18,
        fontWeight: '700',
    },
    breakdownSection: {
        marginBottom: 16,
    },
    breakdownTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 12,
    },
    breakdownItem: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    breakdownHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    breakdownCategory: {
        fontSize: 13,
        fontWeight: '600',
        color: '#0F172A',
    },
    breakdownScore: {
        fontSize: 14,
        fontWeight: '700',
        color: '#3B82F6',
    },
    breakdownDetails: {
        fontSize: 11,
        color: '#64748B',
        lineHeight: 16,
    },
    criteriaSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    criteriaTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 8,
    },
    criteriaText: {
        fontSize: 11,
        color: '#64748B',
        marginBottom: 4,
        lineHeight: 16,
    },
    statusButtonsContainer: {
        marginBottom: 16,
    },
    statusButtonsTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 12,
    },
    statusButtonsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    statusButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 10,
        gap: 6,
    },
    acceptedButton: {
        backgroundColor: '#10B981',
    },
    shortlistedButton: {
        backgroundColor: '#F59E0B',
    },
    rejectedButton: {
        backgroundColor: '#EF4444',
    },
    statusButtonText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    uploadSection: {
        marginTop: 20,
        marginBottom: 24
    },
    uploadHorizontal: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 14
    },
    uploadTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B'
    },
    optionalBadge: {
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6
    },
    optionalText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#94A3B8'
    },
    uploadBtn: {
        backgroundColor: '#F8FAFC',
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1.2,
        borderColor: '#DBEAFE',
        borderStyle: 'solid'
    },
    uploadBtnDisabled: {
        backgroundColor: '#F1F5F9',
        borderColor: '#E2E8F0',
        opacity: 0.6
    },
    uploadIconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12
    },
    uploadIconDisabled: {
        backgroundColor: '#CBD5E1'
    },
    uploadBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.primary
    },
    uploadBtnTextDisabled: {
        color: '#94A3B8'
    },
    uploadSubText: {
        fontSize: 11,
        color: '#64748B',
        marginTop: 4
    },
    uploadSubTextDisabled: {
        color: '#94A3B8'
    },
    uploadLimitText: {
        fontSize: 10,
        color: '#94A3B8',
        marginTop: 12,
        fontStyle: 'italic'
    },
    recordingInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 18,
        padding: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },
    recordingName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B'
    },
    recordingSize: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 2
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 14,
        color: '#1E293B',
        paddingVertical: 0
    },
    recordingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9'
    },
    recordingItemIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center'
    },
    recordingItemTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B'
    },
    recordingItemFolder: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 2
    },
});

export default ApplicantFeedbackScreen;
