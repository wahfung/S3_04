/* ========== 模拟数据 ========== */
const MOCK_PATIENTS = [
    { bed: '01', name: '王建国', gender: '男', age: 65, days: 7, doctor: '李明', nurse: '张丽', admitDate: '2026-02-20', diagnosis: '冠心病', level: '一级', tags: ['病重', '输血', '跌倒风险'], team: 'A' },
    { bed: '02', name: '张秀英', gender: '女', age: 72, days: 12, doctor: '陈伟', nurse: '王芳', admitDate: '2026-02-15', diagnosis: '心力衰竭', level: '特级', tags: ['病危', '压疮风险'], team: 'A' },
    { bed: '03', name: '李志强', gender: '男', age: 58, days: 3, doctor: '李明', nurse: '张丽', admitDate: '2026-02-24', diagnosis: '心肌梗死', level: '一级', tags: ['术后', '疼痛'], team: 'A' },
    { bed: '04', name: '刘淑珍', gender: '女', age: 80, days: 21, doctor: '王大力', nurse: '刘婷', admitDate: '2026-02-06', diagnosis: '房颤', level: '二级', tags: ['高龄', '跌倒风险'], team: 'B' },
    { bed: '05', name: '陈国平', gender: '男', age: 45, days: 2, doctor: '陈伟', nurse: '王芳', admitDate: '2026-02-25', diagnosis: '不稳定型心绞痛', level: '二级', tags: ['新入院'], team: 'B' },
    { bed: '06', name: '赵美玲', gender: '女', age: 67, days: 5, doctor: '李明', nurse: '张丽', admitDate: '2026-02-22', diagnosis: '高血压危象', level: '一级', tags: ['高血压'], team: 'A' },
    { bed: '07', name: '孙伟明', gender: '男', age: 55, days: 8, doctor: '王大力', nurse: '刘婷', admitDate: '2026-02-19', diagnosis: '主动脉瓣狭窄', level: '二级', tags: ['术前'], team: 'B' },
    { bed: '08', name: '', gender: '', age: 0, days: 0, doctor: '', nurse: '', admitDate: '', diagnosis: '', level: '', tags: [], team: '' },
    { bed: '09', name: '周丽华', gender: '女', age: 61, days: 4, doctor: '陈伟', nurse: '王芳', admitDate: '2026-02-23', diagnosis: '扩张型心肌病', level: '一级', tags: ['病重', '心电监护'], team: 'C' },
    { bed: '10', name: '吴强', gender: '男', age: 48, days: 1, doctor: '李明', nurse: '张丽', admitDate: '2026-02-26', diagnosis: '急性心肌炎', level: '一级', tags: ['新入院', '病重'], team: 'C' },
    { bed: '11', name: '黄金凤', gender: '女', age: 75, days: 15, doctor: '王大力', nurse: '刘婷', admitDate: '2026-02-12', diagnosis: '慢性心衰', level: '二级', tags: ['高龄'], team: 'C' },
    { bed: '12', name: '郑海涛', gender: '男', age: 52, days: 6, doctor: '陈伟', nurse: '张丽', admitDate: '2026-02-21', diagnosis: '心律失常', level: '三级', tags: [], team: 'A' },
    { bed: '13', name: '', gender: '', age: 0, days: 0, doctor: '', nurse: '', admitDate: '', diagnosis: '', level: '', tags: [], team: '' },
    { bed: '14', name: '林淑芬', gender: '女', age: 69, days: 9, doctor: '李明', nurse: '刘婷', admitDate: '2026-02-18', diagnosis: '肺动脉高压', level: '一级', tags: ['吸氧', '病重'], team: 'B' },
    { bed: '15', name: '杨志刚', gender: '男', age: 42, days: 3, doctor: '王大力', nurse: '王芳', admitDate: '2026-02-24', diagnosis: '感染性心内膜炎', level: '一级', tags: ['发热', '输血'], team: 'C' },
    { bed: '16', name: '何秀兰', gender: '女', age: 78, days: 18, doctor: '陈伟', nurse: '张丽', admitDate: '2026-02-09', diagnosis: '二尖瓣关闭不全', level: '二级', tags: ['高龄', '术后'], team: 'A' },
];

const MOCK_FOCUS_ITEMS = [
    { title: '一级护理', count: 5, type: 'danger', patients: ['01-王建国', '03-李志强', '06-赵美玲', '09-周丽华', '10-吴强'] },
    { title: '特级护理', count: 1, type: 'danger', patients: ['02-张秀英'] },
    { title: '病重/病危', count: 4, type: 'danger', patients: ['01-王建国', '02-张秀英', '09-周丽华', '10-吴强'] },
    { title: '跌倒风险', count: 2, type: 'warning', patients: ['01-王建国', '04-刘淑珍'] },
    { title: '压疮风险', count: 1, type: 'warning', patients: ['02-张秀英'] },
    { title: '输血', count: 2, type: 'info', patients: ['01-王建国', '15-杨志刚'] },
    { title: '新入院', count: 2, type: 'info', patients: ['05-陈国平', '10-吴强'] },
    { title: '术前/术后', count: 3, type: 'info', patients: ['03-李志强', '07-孙伟明', '16-何秀兰'] },
];

const MOCK_ORDERS = [
    { time: '10:15', date: '02-27', content: '01床 王建国 - 新增：氯吡格雷 75mg qd po', isNew: true },
    { time: '10:10', date: '02-27', content: '03床 李志强 - 修改：阿司匹林 100mg→200mg bid po', isNew: true },
    { time: '09:55', date: '02-27', content: '10床 吴强 - 新增：多巴胺注射液 200mg ivgtt', isNew: true },
    { time: '09:40', date: '02-27', content: '02床 张秀英 - 新增：呋塞米注射液 20mg iv', isNew: false },
    { time: '09:30', date: '02-27', content: '09床 周丽华 - 停止：硝酸甘油注射液 持续泵入', isNew: false },
    { time: '09:20', date: '02-27', content: '06床 赵美玲 - 新增：硝苯地平控释片 30mg qd po', isNew: false },
    { time: '09:00', date: '02-27', content: '15床 杨志刚 - 新增：红细胞悬液 2U 输血', isNew: false },
];

const MOCK_MESSAGES = [
    { author: '张丽', text: '01床王建国今晚需特别关注心率变化，医嘱已调整药物剂量', time: '10:05' },
    { author: '王芳', text: '备注：03床李志强术后第3天，明日可拔除引流管', time: '09:30' },
    { author: '刘婷', text: '14床林淑芬家属要求明日与主治医生谈话，已通知李明医生', time: '08:45' },
    { author: '张丽', text: '提醒：今日下午14:00有科室护理教学查房', time: '08:30' },
];

const MOCK_DUTY_DOCTORS = [
    { name: '李明', title: '主任医师', shift: '白班' },
    { name: '陈伟', title: '副主任医师', shift: '白班' },
    { name: '王大力', title: '主治医师', shift: '小夜班' },
    { name: '赵志远', title: '住院医师', shift: '大夜班' },
];

const MOCK_WEEK_PLAN = [
    { day: '周一', content: '护理业务学习 - 心衰患者护理要点' },
    { day: '周二', content: '科室质控检查' },
    { day: '周三', content: '护理教学查房' },
    { day: '周四', content: '急救技能培训' },
    { day: '周五', content: '护理文书检查' },
    { day: '周六', content: '护理安全讨论会' },
];

const MOCK_CONTACTS = [
    { dept: '心内科一病区', phone: '8101' }, { dept: '心内科二病区', phone: '8102' },
    { dept: '呼吸科病区', phone: '8201' }, { dept: '神经内科病区', phone: '8301' },
    { dept: '骨科病区', phone: '8401' }, { dept: '消化科病区', phone: '8501' },
    { dept: '急诊科', phone: '8601' }, { dept: 'ICU', phone: '8701' },
    { dept: '手术室', phone: '8801' }, { dept: '检验科', phone: '8901' },
    { dept: '影像科', phone: '8902' }, { dept: '药房', phone: '8903' },
    { dept: '住院处', phone: '8904' }, { dept: '医务科', phone: '8905' },
    { dept: '护理部', phone: '8906' }, { dept: '供应室', phone: '8907' },
    { dept: '病案室', phone: '8908' }, { dept: '总务科', phone: '8909' },
];

const MOCK_TASKS = [
    {
        type: 'vitals', name: '体温测量', freq: 'bid', time: '10:00', patients: [
            { bed: '01', name: '王建国', team: 'A', done: false },
            { bed: '02', name: '张秀英', team: 'A', done: true },
            { bed: '03', name: '李志强', team: 'A', done: false },
            { bed: '09', name: '周丽华', team: 'C', done: false },
            { bed: '10', name: '吴强', team: 'C', done: false },
        ]
    },
    {
        type: 'vitals', name: '血压监测', freq: 'q4h', time: '10:00', patients: [
            { bed: '01', name: '王建国', team: 'A', done: true },
            { bed: '06', name: '赵美玲', team: 'A', done: false },
            { bed: '14', name: '林淑芬', team: 'B', done: false },
        ]
    },
    {
        type: 'vitals', name: '血氧饱和度', freq: 'q2h', time: '10:00', patients: [
            { bed: '02', name: '张秀英', team: 'A', done: false },
            { bed: '09', name: '周丽华', team: 'C', done: true },
            { bed: '14', name: '林淑芬', team: 'B', done: false },
        ]
    },
    {
        type: 'medication', name: '口服给药', freq: 'bid', time: '10:00', patients: [
            { bed: '01', name: '王建国', team: 'A', done: false },
            { bed: '04', name: '刘淑珍', team: 'B', done: true },
            { bed: '06', name: '赵美玲', team: 'A', done: false },
            { bed: '12', name: '郑海涛', team: 'A', done: true },
        ]
    },
    {
        type: 'infusion', name: '静脉输液', freq: 'qd', time: '09:00', patients: [
            { bed: '02', name: '张秀英', team: 'A', done: true },
            { bed: '10', name: '吴强', team: 'C', done: false },
            { bed: '15', name: '杨志刚', team: 'C', done: false },
        ]
    },
    {
        type: 'care', name: '翻身护理', freq: 'q2h', time: '10:00', patients: [
            { bed: '02', name: '张秀英', team: 'A', done: false },
        ]
    },
    {
        type: 'care', name: '管路护理', freq: 'qd', time: '08:00', patients: [
            { bed: '03', name: '李志强', team: 'A', done: true },
            { bed: '10', name: '吴强', team: 'C', done: true },
        ]
    },
];

const MOCK_HANDOVER_STATS = {
    day: { total: 42, discharge: 2, admit: 3, transferIn: 1, transferOut: 0, surgery: 2, death: 0, level1: 5, level2: 4, special: 1, critical: 4, transfusion: 2 },
    evening: { total: 43, discharge: 0, admit: 1, transferIn: 0, transferOut: 1, surgery: 0, death: 0, level1: 5, level2: 4, special: 1, critical: 4, transfusion: 1 },
    night: { total: 43, discharge: 0, admit: 0, transferIn: 0, transferOut: 0, surgery: 0, death: 0, level1: 5, level2: 4, special: 1, critical: 4, transfusion: 0 },
};

const MOCK_HANDOVER_DETAIL = [
    { item: '新入院', bed: '05', name: '陈国平', diagnosis: '不稳定型心绞痛', content: '今日入院，二级护理，已完成入院评估，遵医嘱行心电监护' },
    { item: '新入院', bed: '10', name: '吴强', diagnosis: '急性心肌炎', content: '今日入院，一级护理，病重，持续心电监护，多巴胺泵入中' },
    { item: '手术', bed: '03', name: '李志强', diagnosis: '心肌梗死', content: 'PCI术后第3天，恢复良好，引流管在位通畅' },
    { item: '病危', bed: '02', name: '张秀英', diagnosis: '心力衰竭', content: '特级护理，持续心电监护，氧饱和度波动88%-95%，呋塞米20mg iv已执行' },
    { item: '输血', bed: '15', name: '杨志刚', diagnosis: '感染性心内膜炎', content: '红细胞悬液2U输血中，输血反应观察中，体温37.5℃' },
    { item: '出院', bed: '--', name: '马晓明', diagnosis: '心律失常', content: '今日出院，出院带药已发放，出院指导已完成' },
    { item: '出院', bed: '--', name: '蔡文华', diagnosis: '高血压', content: '今日出院，出院带药已发放，嘱定期复查' },
    { item: '病重', bed: '01', name: '王建国', diagnosis: '冠心病', content: '一级护理，心率偏快90-100次/分，药物调整后观察中' },
    { item: '病重', bed: '09', name: '周丽华', diagnosis: '扩张型心肌病', content: '一级护理，心功能III级，利尿效果可，今日体重下降0.5kg' },
];

const MOCK_SURGERIES = {
    preparing: [
        { bed: '07', name: '孙伟明', status: '预约', statusLabel: '已预约', surgery: '主动脉瓣置换术', surgeon: '张院长' },
    ],
    ongoing: [
        { bed: '03', name: '李志强', status: '手术完成', statusLabel: '恢复中', surgery: 'PCI经皮冠状动脉介入术', surgeon: '李明' },
    ],
    completed: [
        { bed: '16', name: '何秀兰', status: '手术完成', statusLabel: '已完成', surgery: '二尖瓣修复术', surgeon: '王大力' },
    ],
};

const MOCK_EXAMS = {
    preparing: [
        { bed: '05', name: '陈国平', status: '预约', statusLabel: '待检查', exam: '冠脉CTA', dept: '影像科' },
        { bed: '11', name: '黄金凤', status: '预约', statusLabel: '待检查', exam: '心脏彩超', dept: '超声科' },
    ],
    completed: [
        { bed: '01', name: '王建国', status: '检查完成', statusLabel: '已完成', exam: '心电图', dept: '心电图室' },
        { bed: '04', name: '刘淑珍', status: '检查完成', statusLabel: '已完成', exam: '胸部X线', dept: '影像科' },
    ],
};

const MOCK_SCHEDULE = [
    { name: '张丽', level: 'N3', shifts: ['白', '白', '小夜', '休', '白', '大夜', '休'] },
    { name: '王芳', level: 'N2', shifts: ['白', '小夜', '休', '白', '白', '休', '大夜'] },
    { name: '刘婷', level: 'N3', shifts: ['小夜', '休', '白', '白', '大夜', '休', '白'] },
    { name: '赵萍', level: 'N1', shifts: ['白', '白', '白', '小夜', '休', '白', '休'] },
    { name: '孙悦', level: 'N2', shifts: ['大夜', '休', '白', '白', '白', '小夜', '休'] },
    { name: '周倩', level: 'N1', shifts: ['休', '白', '大夜', '休', '白', '白', '小夜'] },
    { name: '吴敏', level: 'N2', shifts: ['白', '大夜', '休', '白', '小夜', '休', '白'] },
    { name: '陈静', level: 'N3', shifts: ['白', '白', '休', '大夜', '休', '白', '白'] },
];

const MOCK_PLATFORMS = [
    { name: 'HIS', fullName: '医院信息系统', icon: 'ri-hospital-line', connected: true },
    { name: '智能护理', fullName: '智能护理系统', icon: 'ri-nurse-line', connected: true },
    { name: '护理管理', fullName: '护理管理系统', icon: 'ri-team-line', connected: true },
    { name: '手麻系统', fullName: '手术麻醉系统', icon: 'ri-surgical-mask-line', connected: true },
    { name: 'PACS', fullName: '影像归档系统', icon: 'ri-image-line', connected: true },
    { name: 'EMR', fullName: '电子病历系统', icon: 'ri-file-text-line', connected: false },
];

const BEDCARD_FIELDS = [
    { id: 'bedNo', name: '床号', enabled: true },
    { id: 'name', name: '姓名', enabled: true },
    { id: 'gender', name: '性别', enabled: true },
    { id: 'days', name: '住院天数', enabled: true },
    { id: 'doctor', name: '主管医生', enabled: true },
    { id: 'nurse', name: '责任护士', enabled: true },
    { id: 'admitDate', name: '入院时间', enabled: true },
    { id: 'diagnosis', name: '诊断', enabled: false },
    { id: 'level', name: '护理等级', enabled: true },
    { id: 'tags', name: '护理标签', enabled: true },
    { id: 'age', name: '年龄', enabled: false },
];

const MOCK_LOG_ITEMS = [
    { id: 1, name: '一级护理', category: '护理等级', ward: '心内科一病区', enabled: true },
    { id: 2, name: '特级护理', category: '护理等级', ward: '心内科一病区', enabled: true },
    { id: 3, name: '病重/病危', category: '重点关注', ward: '心内科一病区', enabled: true },
    { id: 4, name: '跌倒风险', category: '安全管理', ward: '心内科一病区', enabled: true },
    { id: 5, name: '压疮风险', category: '安全管理', ward: '心内科一病区', enabled: true },
    { id: 6, name: '输血', category: '治疗项目', ward: '心内科一病区', enabled: true },
    { id: 7, name: '新入院', category: '患者动态', ward: '心内科一病区', enabled: true },
    { id: 8, name: '术前/术后', category: '手术管理', ward: '心内科一病区', enabled: true },
    { id: 9, name: '导管护理', category: '护理操作', ward: '心内科一病区', enabled: false },
    { id: 10, name: '隔离患者', category: '感染控制', ward: '心内科一病区', enabled: false },
];

const MOCK_TASK_CONFIGS = [
    { name: '体温测量', type: '体征监测', freq: 'bid', rule: '全部一级以上护理患者' },
    { name: '血压监测', type: '体征监测', freq: 'q4h', rule: '高血压、心衰、术后患者' },
    { name: '血氧饱和度', type: '体征监测', freq: 'q2h', rule: '吸氧、呼吸困难患者' },
    { name: '口服给药', type: '给药任务', freq: '遵医嘱', rule: '有口服药医嘱患者' },
    { name: '静脉输液', type: '给药任务', freq: '遵医嘱', rule: '有输液医嘱患者' },
    { name: '翻身护理', type: '护理操作', freq: 'q2h', rule: '长期卧床、压疮高风险患者' },
    { name: '管路护理', type: '护理操作', freq: 'qd', rule: '留置管路患者' },
];

// 呼叫器原因分类
const CALL_REASONS = [
    { id: 'emergency', name: '紧急呼叫', icon: 'ri-alarm-warning-line', color: '#ef4444', priority: 1 },
    { id: 'pain', name: '疼痛不适', icon: 'ri-heart-pulse-line', color: '#f59e0b', priority: 2 },
    { id: 'toilet', name: '如厕协助', icon: 'ri-user-location-line', color: '#3b82f6', priority: 3 },
    { id: 'medication', name: '用药咨询', icon: 'ri-capsule-line', color: '#10b981', priority: 4 },
    { id: 'infusion', name: '输液异常', icon: 'ri-drop-line', color: '#f59e0b', priority: 2 },
    { id: 'device', name: '设备故障', icon: 'ri-tools-line', color: '#64748b', priority: 5 },
    { id: 'other', name: '其他需求', icon: 'ri-question-line', color: '#8b5cf6', priority: 6 },
];

// 呼叫器状态
const CALL_STATUS = {
    PENDING: 'pending',       // 待响应
    ACCEPTED: 'accepted',     // 已接单
    PROCESSING: 'processing', // 处理中
    COMPLETED: 'completed',   // 已完成
    CANCELLED: 'cancelled'    // 已取消
};

// 模拟呼叫器数据
let MOCK_CALLS = [
    {
        id: 'CALL001',
        bed: '03',
        patientName: '李志强',
        reason: 'pain',
        reasonName: '疼痛不适',
        status: 'pending',
        callTime: new Date(Date.now() - 2 * 60 * 1000).toISOString(), // 2分钟前
        acceptTime: null,
        completeTime: null,
        nurseId: null,
        nurseName: null,
        responseDuration: null,
        totalDuration: null,
        notes: ''
    },
    {
        id: 'CALL002',
        bed: '09',
        patientName: '周丽华',
        reason: 'infusion',
        reasonName: '输液异常',
        status: 'accepted',
        callTime: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5分钟前
        acceptTime: new Date(Date.now() - 3 * 60 * 1000).toISOString(), // 3分钟前
        completeTime: null,
        nurseId: 'N001',
        nurseName: '张丽',
        responseDuration: 120, // 2分钟响应
        totalDuration: null,
        notes: '输液管有气泡'
    },
    {
        id: 'CALL003',
        bed: '01',
        patientName: '王建国',
        reason: 'emergency',
        reasonName: '紧急呼叫',
        status: 'processing',
        callTime: new Date(Date.now() - 8 * 60 * 1000).toISOString(), // 8分钟前
        acceptTime: new Date(Date.now() - 6 * 60 * 1000).toISOString(), // 6分钟前
        completeTime: null,
        nurseId: 'N002',
        nurseName: '王芳',
        responseDuration: 120, // 2分钟响应
        totalDuration: null,
        notes: '胸闷气短'
    },
    {
        id: 'CALL004',
        bed: '12',
        patientName: '郑海涛',
        reason: 'toilet',
        reasonName: '如厕协助',
        status: 'completed',
        callTime: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15分钟前
        acceptTime: new Date(Date.now() - 13 * 60 * 1000).toISOString(), // 13分钟前
        completeTime: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5分钟前
        nurseId: 'N001',
        nurseName: '张丽',
        responseDuration: 120, // 2分钟响应
        totalDuration: 600, // 10分钟总时长
        notes: '协助如厕完成'
    },
    {
        id: 'CALL005',
        bed: '06',
        patientName: '赵美玲',
        reason: 'medication',
        reasonName: '用药咨询',
        status: 'completed',
        callTime: new Date(Date.now() - 25 * 60 * 1000).toISOString(), // 25分钟前
        acceptTime: new Date(Date.now() - 23 * 60 * 1000).toISOString(), // 23分钟前
        completeTime: new Date(Date.now() - 18 * 60 * 1000).toISOString(), // 18分钟前
        nurseId: 'N003',
        nurseName: '刘婷',
        responseDuration: 120, // 2分钟响应
        totalDuration: 300, // 5分钟总时长
        notes: '解答用药疑问'
    }
];

// 护士列表
const MOCK_NURSES = [
    { id: 'N001', name: '张丽', level: 'N3', status: 'online' },
    { id: 'N002', name: '王芳', level: 'N2', status: 'online' },
    { id: 'N003', name: '刘婷', level: 'N3', status: 'online' },
    { id: 'N004', name: '赵萍', level: 'N1', status: 'busy' },
    { id: 'N005', name: '孙悦', level: 'N2', status: 'offline' },
];

// 呼叫统计
let CALL_STATISTICS = {
    today: {
        total: 23,
        completed: 18,
        pending: 1,
        processing: 1,
        avgResponseTime: 95, // 平均响应时间（秒）
        avgTotalTime: 380,   // 平均总处理时间（秒）
        byReason: {
            emergency: 2,
            pain: 5,
            toilet: 8,
            medication: 4,
            infusion: 3,
            device: 0,
            other: 1
        }
    },
    history: []
};
