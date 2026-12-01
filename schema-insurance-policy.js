// 保险单字段描述（阶段 C3 · 第 7 页）
//
// 这页没有模板系统（没有 isFld / DOC_DEFAULT_FIELDS），字段全是无条件渲染，
// 所以整页用 alwaysShow，行为与原来一致。
// 明细里数量和投保金额都是**文本输入**（不是 number），照原样表达。
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('insurance_policy', {
    logo: false,

    sections: [
      {
        key: 'policy',
        titleZh: '保险信息', titleEn: 'Insurance Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false, alwaysShow: true,
        fields: [
          { key: 'policy.policyNo', field: 'policyNo', zh: '保单号', en: 'Policy No.' },
          { key: 'policy.invoiceNo', field: 'invoiceNo', zh: '发票号', en: 'Invoice No.' },
          { key: 'policy.contractNo', field: 'contractNo', zh: '合同号', en: 'Contract No.' },
          { key: 'policy.dateOfInsurance', field: 'dateOfInsurance', zh: '投保日期', en: 'Date of Insurance', type: 'date' }
        ]
      },
      {
        key: 'insured',
        titleZh: '投保人信息', titleEn: 'Insured Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false, alwaysShow: true,
        fields: [
          { key: 'insured.insuredName', field: 'insuredName', zh: '名称', en: 'Name' },
          { key: 'insured.insuredAddress', field: 'insuredAddress', zh: '地址', en: 'Address' }
        ]
      },
      {
        key: 'beneficiary',
        titleZh: '受益人信息', titleEn: 'Beneficiary Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false, alwaysShow: true,
        fields: [
          { key: 'beneficiary.beneficiaryName', field: 'beneficiaryName', zh: '名称', en: 'Name' },
          { key: 'beneficiary.beneficiaryAddress', field: 'beneficiaryAddress', zh: '地址', en: 'Address' }
        ]
      },
      {
        key: 'voyage',
        titleZh: '运输信息', titleEn: 'Voyage Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false, alwaysShow: true,
        fields: [
          { key: 'voyage.voyageFrom', field: 'voyageFrom', zh: '起运地', en: 'Voyage From' },
          { key: 'voyage.voyageTo', field: 'voyageTo', zh: '目的地', en: 'Voyage To' },
          { key: 'voyage.meansOfTransport', field: 'meansOfTransport', zh: '运输方式', en: 'Means of Transport' },
          { key: 'voyage.vessel', field: 'vessel', zh: '船名', en: 'Vessel' }
        ]
      },
      {
        key: 'terms',
        titleZh: '保险条款', titleEn: 'Insurance Terms',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))',
        marginTop: false, alwaysShow: true,
        fields: [
          { key: 'terms.insuranceConditions', field: 'insuranceConditions', zh: '保险条件', en: 'Insurance Conditions' },
          { key: 'terms.insuranceClauses', field: 'insuranceClauses', zh: '保险条款', en: 'Insurance Clauses' },
          { key: 'terms.currency', field: 'currency', zh: '货币', en: 'Currency' },
          { key: 'terms.totalInsuredAmount', field: 'totalInsuredAmount', zh: '保险总金额', en: 'Total Insured Amount' },
          { key: 'terms.premiumRate', field: 'premiumRate', zh: '保费率', en: 'Premium Rate (%)' },
          { key: 'terms.premiumAmount', field: 'premiumAmount', zh: '保费金额', en: 'Premium Amount' }
        ]
      }
    ],

    items: {
      titleZh: '货品明细', titleEn: 'Goods Details',
      hintZh: '逐项添加货品。', hintEn: 'Add items.',
      marginTop: false,
      subLabel: false,
      textareaRows: 2,
      ignoreVisibility: true,
      cols: [
        { key: 'items.marks', field: 'marks', label: 'MARKS', labelCn: '唛头' },
        { key: 'items.numberOfPkgs', field: 'numberOfPkgs', label: 'NO.PKGS', labelCn: '件数', align: 'center' },
        { key: 'items.description', field: 'description', label: 'DESCRIPTION', labelCn: '描述', type: 'textarea' },
        { key: 'items.hsCode', field: 'hsCode', label: 'HS Code', labelCn: 'HS编码' },
        { key: 'items.quantity', field: 'quantity', label: 'QTY', labelCn: '数量', align: 'center' },
        { key: 'items.insuredAmount', field: 'insuredAmount', label: 'Insured Amt', labelCn: '投保金额', align: 'right' }
      ]
    },

    declaration: {
      titleZh: '声明与签发', titleEn: 'Declaration & Issue',
      marginTop: false,
      alwaysShow: true,
      textareas: [
        { key: 'declaration.text', field: 'declaration', zh: '声明内容', en: 'Declaration', rows: 2 }
      ],
      grid: 'repeat(auto-fit, minmax(200px, 1fr))',
      fields: [
        { key: 'declaration.insurerName', field: 'insurerName', zh: '保险人名称', en: 'Insurer Name' },
        { key: 'declaration.signatureDate', field: 'signatureDate', zh: '签发日期', en: 'Date', type: 'date' }
      ]
    }
  });
})();
