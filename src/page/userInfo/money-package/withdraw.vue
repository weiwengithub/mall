<template>
  <div class="withdraw-page info_page_container">
    <div class="page-title" @click="goBack">
      <i class="el-icon-arrow-left"></i>
      {{ $t('message.home.我的钱包') }}/{{ $t('message.home.提现') }}
    </div>

    <el-tabs v-model="withdrawType" class="recharge-tabs withdraw-tabs">
      <el-tab-pane :label="$t('message.home.加密货币')" name="crypto">
        <el-form
          ref="cryptoFormRef"
          label-position="top"
          :model="formCrypto"
          :rules="cryptoRules"
          class="withdraw-form"
          v-loading="httpLoading"
        >
      <el-form-item :label="$t('message.home.请选择币种')" prop="coin">
        <el-select v-model="formCrypto.coin" filterable :placeholder="$t('message.home.请选择币种')" @change="handleCoinChange">
          <el-option v-for="item in cryptoOptions" :key="item.coin" :label="item.coin" :value="item.coin" />
        </el-select>
      </el-form-item>

      <el-form-item :label="$t('message.home.区块链网络')" prop="network">
        <el-select v-model="formCrypto.network" filterable :placeholder="$t('message.home.请选择区块链网络')" @change="calculateQuote">
          <el-option v-for="item in networkOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>

      <el-form-item :label="$t('message.home.提现地址')" prop="address" class="wallet-address">
        <el-input
          v-model="formCrypto.address"
          :placeholder="$t('message.home.请输入提币地址')"
          :disabled="addressReadonly"
        />
        <span :class="['copy-btn', { disabled: !formCrypto.address }]" @click="copy(formCrypto.address)">
          {{ $t('message.home.复制') }}
        </span>
      </el-form-item>

      <el-form-item :label="$t('message.home.数量')" prop="amount">
        <el-input
          v-model="formCrypto.amount"
          maxlength="16"
          type="number"
          :placeholder="amountPlaceholder"
          @input="sanitizeCryptoAmount"
          class="amount-input"
        >
          <template slot="suffix">
            <div class="input-suffix-tags">
              <span class="input-tag">{{ amountUnit }}</span>
            </div>
          </template>
        </el-input>
        <div class="field-helper highlight-text">
          {{ $t('message.home.余额') }}: {{ numberFormat(money) }} USDT
          <span v-if="cryptoBalanceHint">（≈ {{ cryptoBalanceHint }}）</span>
        </div>
      </el-form-item>

      <el-form-item :label="$t('message.home.预计到账')">
        <el-input :value="quoteArrival" disabled class="info-display info-display--single">
          <template slot="suffix">
            <div class="input-suffix-tags">
              <span class="input-tag">{{ quoteArrivalUnit }}</span>
            </div>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item :label="$t('message.home.手续费')">
        <el-input :value="quoteFee" disabled class="info-display info-display--double">
          <template slot="suffix">
            <div class="input-suffix-tags">
              <span class="input-tag">{{ feeRateDisplay }}</span>
              <span class="input-tag">{{ feeUnit }}</span>
            </div>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" style="width: 100%" @click="submitCrypto">{{ $t('message.home.确定') }}</el-button>
      </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane
        v-if="bankOptions.length"
        :label="$t('message.home.银行卡')"
        name="bank"
      >
        <el-form
          ref="bankFormRef"
          label-position="top"
          :model="formBank"
          :rules="bankRules"
          class="withdraw-form"
          v-loading="httpLoading"
        >
      <el-form-item :label="$t('message.home.请选择币种')" prop="currency">
        <el-select v-model="formBank.currency" filterable :placeholder="$t('message.home.请选择币种')" @change="handleBankCurrencyChange">
          <el-option v-for="item in bankOptions" :key="item.currency" :label="item.currency" :value="item.currency" />
        </el-select>
      </el-form-item>

      <el-form-item :label="$t('message.home.收款银行')" prop="bankName">
        <el-input v-model="formBank.bankName" :placeholder="$t('message.home.收款银行')" />
      </el-form-item>

      <el-form-item :label="$t('message.home.收款人姓名')" prop="bankUserName">
        <el-input v-model="formBank.bankUserName" :placeholder="$t('message.home.收款人姓名')" />
      </el-form-item>

      <el-form-item :label="$t('message.home.收款账户')" prop="bankCardNo">
        <el-input v-model="formBank.bankCardNo" :placeholder="$t('message.home.收款账户')" />
      </el-form-item>

      <el-form-item :label="$t('message.home.银行地址')">
        <el-input v-model="formBank.bankAddress" :placeholder="$t('message.home.银行地址')" />
      </el-form-item>

      <el-form-item :label="$t('message.home.SWIFT码')">
        <el-input v-model="formBank.swiftCode" :placeholder="$t('message.home.SWIFT码')" />
      </el-form-item>

      <el-form-item :label="$t('message.home.数量')" prop="amount">
        <el-input
          v-model="formBank.amount"
          maxlength="16"
          type="number"
          :placeholder="amountPlaceholder"
          @input="sanitizeBankAmount"
          class="amount-input"
        >
          <template slot="suffix">
            <div class="input-suffix-tags">
              <span class="input-tag">{{ amountUnit }}</span>
            </div>
          </template>
        </el-input>
        <div class="field-helper highlight-text">
          {{ $t('message.home.余额') }}: {{ numberFormat(money) }} USDT
        </div>
      </el-form-item>

      <el-form-item :label="$t('message.home.预计到账')">
        <el-input :value="quoteArrival" disabled class="info-display info-display--single">
          <template slot="suffix">
            <div class="input-suffix-tags">
              <span class="input-tag">{{ quoteArrivalUnit }}</span>
            </div>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item :label="$t('message.home.手续费')">
        <el-input :value="quoteFee" disabled class="info-display info-display--double">
          <template slot="suffix">
            <div class="input-suffix-tags">
              <span class="input-tag">{{ feeRateDisplay }}</span>
              <span class="input-tag">{{ feeUnit }}</span>
            </div>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" style="width: 100%" @click="submitBank">{{ $t('message.home.确定') }}</el-button>
      </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>

    <EsPayModal v-model="payModalShow" :payCallback="payCallback" :payLoading="btnLoading" />
    <EsOnlineServiceView v-model="showOnlieService" />

    <el-dialog
      :title="$t('message.home.提款地址绑定')"
      :visible.sync="bindingVisible"
      width="420px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <el-form label-position="top" :model="bindingForm" :rules="bindingRules" ref="bindingFormRef">
        <el-form-item :label="$t('message.home.请选择币种')" prop="coin">
          <el-select v-model="bindingForm.coin" filterable :placeholder="$t('message.home.请选择币种')" @change="handleBindingCoinChange">
            <el-option v-for="item in cryptoOptions" :key="item.coin" :label="item.coin" :value="item.coin" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('message.home.区块链网络')" prop="network">
          <el-select v-model="bindingForm.network" filterable :placeholder="$t('message.home.请选择区块链网络')">
            <el-option v-for="item in bindingNetworks" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('message.home.提现地址')" prop="address">
          <el-input v-model="bindingForm.address" :placeholder="$t('message.home.请输入提币地址')" />
        </el-form-item>
      </el-form>
      <div class="binding-tip">{{ $t('message.home.仅能绑定一个收款地址!') }}</div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="bindingVisible = false">{{ $t('message.home.取消订单') }}</el-button>
        <el-button type="primary" @click="bindWithdrawAddress">{{ $t('message.home.确定') }}</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import EsPayModal from "@/page/settlementPage/payModal";
import { Widerrufsfrist, BindWithdrawAddress, WithdrawLimitConfigApi } from "@/api/withdraw";
import { copyTextToClipboard, emptyStr, numberFormat } from "@/util";
import { accTimes, accMinus, accDiv } from "@/util/math";

const DEFAULT_TYPE = "crypto";
const BANK_CHANNEL = "bank";

export default {
  name: "WithdrawPage",
  components: { EsPayModal },
  data() {
    return {
      itemname: process.env.VUE_APP_ITEM_NAME,
      withdrawType: DEFAULT_TYPE,
      cryptoOptions: [],
      bankOptions: [],
      coinPriceMap: {},
      bankRateMap: {},
      quoteArrival: '0.00',
      quoteArrivalUnit: 'USDT',
      quoteFee: '0.00',
      formCrypto: {
        coin: "",
        network: "",
        address: "",
        amount: "",
      },
      formBank: {
        currency: "",
        bankName: "",
        bankUserName: "",
        bankCardNo: "",
        bankAddress: "",
        swiftCode: "",
        amount: "",
      },
      money: 0,
      addressReadonly: false,
      withdrawOpenData: {},
      payModalShow: false,
      bindingVisible: false,
      bindingForm: {
        coin: "",
        network: "",
        address: "",
      },
      limitConfigLoaded: false,
      limitConfig: {
        min: 0,
        max: 0,
        rawMax: 0,
      },
      showOnlieService: false,
    };
  },
  computed: {
    ...mapGetters("user", ["userBalance"]),
    ...mapGetters("withdraw", [
      "sessionToken",
      "httpLoading",
      "btnLoading",
      "withdrawFee",
      "withdrawConfig",
    ]),
    networkOptions() {
      if (!this.formCrypto.coin) {
        return [];
      }
      const option = this.cryptoOptions.find((item) => item.coin === this.formCrypto.coin);
      return option ? option.networks : [];
    },
    bindingNetworks() {
      if (!this.bindingForm.coin) {
        return [];
      }
      const option = this.cryptoOptions.find((item) => item.coin === this.bindingForm.coin);
      return option ? option.networks : [];
    },
    feeRate() {
      return Number(this.withdrawFee || 0);
    },
    selectedCoinPrice() {
      if (!this.formCrypto.coin) {
        return 1;
      }
      return Number(this.coinPriceMap[this.formCrypto.coin]) || 1;
    },
    selectedBankRate() {
      if (!this.formBank.currency) {
        return 0;
      }
      return Number(this.bankRateMap[this.formBank.currency]) || 0;
    },
    feeRateDisplay() {
      const rate = this.feeRate;
      if (!Number.isFinite(rate) || rate <= 0) {
        return '0.00%';
      }
      const percent = accTimes(rate, 100);
      if (!Number.isFinite(percent)) {
        return '0.00%';
      }
      if (percent >= 1) {
        return `${percent.toFixed(2)}%`;
      }
      if (percent >= 0.1) {
        return `${percent.toFixed(2)}%`;
      }
      return `${percent.toFixed(4)}%`;
    },
    feeUnit() {
      return 'USDT';
    },
    amountUnit() {
      return 'USDT';
    },
    amountPlaceholder() {
      const unit = this.amountUnit || 'USDT';
      const labelPrefix = `${this.$t('message.home.提款范围')}：`;
      if (!this.limitConfigLoaded) {
        return `${labelPrefix}--`;
      }
      const min = Number(this.limitConfig.min || 0);
      const max = Number(this.limitConfig.max || 0);
      const hasMin = Number.isFinite(min) && min > 0;
      const hasMax = Number.isFinite(max) && max > 0;
      if (hasMin && hasMax) {
        const minText = this.formatLimitValue(min);
        const maxText = this.formatLimitValue(max);
        return `${labelPrefix}${minText}~${maxText} ${unit}`;
      }
      if (hasMin) {
        return `${labelPrefix}≥${this.formatLimitValue(min)} ${unit}`;
      }
      if (hasMax) {
        return `${labelPrefix}≤${this.formatLimitValue(max)} ${unit}`;
      }
      return `${labelPrefix}--`;
    },
    cryptoBalanceHint() {
      if (!this.money || !this.formCrypto.coin) {
        return "";
      }
      const price = this.selectedCoinPrice || 1;
      if (!price) {
        return "";
      }
      const value = accDiv(this.money, price);
      return `${numberFormat(value)} ${this.formCrypto.coin}`;
    },
    cryptoRules() {
      return {
        coin: [
          { required: true, message: this.$t('message.home.请选择币种'), trigger: 'change' },
        ],
        network: [
          { required: true, message: this.$t('message.home.请选择区块链网络'), trigger: 'change' },
        ],
        address: [
          {
            validator: (rule, value, callback) => {
              if (!value) {
                callback(this.$t('message.home.请输入提币地址'));
              } else {
                callback();
              }
            },
            trigger: 'blur',
          },
        ],
        amount: [
          {
            validator: (rule, value, callback) => {
              const num = Number(value);
              if (!num || num <= 0) {
                callback(this.$t('message.home.请输入数量'));
                return;
              }
              if (num > this.money) {
                callback(this.$t('message.home.金额超过限制'));
                return;
              }
              callback();
            },
            trigger: 'blur',
          },
        ],
      };
    },
    bankRules() {
      return {
        currency: [
          { required: true, message: this.$t('message.home.请选择币种'), trigger: 'change' },
        ],
        bankName: [
          { required: true, message: this.$t('message.home.收款银行'), trigger: 'blur' },
        ],
        bankUserName: [
          { required: true, message: this.$t('message.home.收款人姓名'), trigger: 'blur' },
        ],
        bankCardNo: [
          { required: true, message: this.$t('message.home.请输入银行卡号'), trigger: 'blur' },
        ],
        amount: [
          {
            validator: (rule, value, callback) => {
              const num = Number(value);
              if (!num || num <= 0) {
                callback(this.$t('message.home.请输入数量'));
                return;
              }
              if (num > this.money) {
                callback(this.$t('message.home.金额超过限制'));
                return;
              }
              callback();
            },
            trigger: 'blur',
          },
        ],
      };
    },
    bindingRules() {
      return {
        coin: [{ required: true, message: this.$t('message.home.请选择币种'), trigger: 'change' }],
        network: [{ required: true, message: this.$t('message.home.请选择区块链网络'), trigger: 'change' }],
        address: [{ required: true, message: this.$t('message.home.请输入提币地址'), trigger: 'blur' }],
      };
    },
  },
  watch: {
    userBalance(newVal) {
      if (Number(newVal) >= 0) {
        this.money = Number(newVal);
        this.refreshLimitMax();
        console.debug('[Withdraw] userBalance 变更', newVal);
      }
    },
    withdrawFee() {
      this.calculateQuote();
    },
    withdrawType(value) {
      if (value === 'bank' && this.itemname === 'SM-wholesale shop') {
        this.showOnlieService = true;
      } else {
        this.showOnlieService = false;
      }
      console.debug('[Withdraw] withdrawType 切换', value);
      this.resetFormsForType();
      this.fetchFeeByType();
    },
  },
  mounted() {
    this.money = Number(this.userBalance || localStorage.getItem('userBalance') || 0);
    this.initialize();
  },
  methods: {
    ...mapActions('withdraw', [
      'requestSessionToken',
      'requestWithdrawFee',
      'requesWithdraw',
      'requestWithdrawConfig',
    ]),
    ...mapActions('user', ['requestGetUserBalanceList']),
    numberFormat,
    formatLimitValue(value) {
      const num = Number(value);
      if (!Number.isFinite(num) || num <= 0) {
        return '0.00';
      }
      return numberFormat(num);
    },
    resolveEffectiveMax(rawMax) {
      const balance = Number(this.money || 0);
      const normalizedRaw = Number(rawMax || 0);
      console.debug('[Withdraw] resolveEffectiveMax 输入', { rawMax, balance });
      if (normalizedRaw > 0) {
        if (balance > 0) {
          return Math.min(normalizedRaw, balance);
        }
        return normalizedRaw;
      }
      return balance > 0 ? balance : 0;
    },
    refreshLimitMax() {
      if (!this.limitConfigLoaded) {
        return;
      }
      const effective = this.resolveEffectiveMax(this.limitConfig.rawMax || 0);
      console.debug('[Withdraw] refreshLimitMax 结果', effective);
      this.limitConfig = {
        ...this.limitConfig,
        max: effective,
      };
    },
    async initialize() {
      try {
        console.debug('[Withdraw] initialize 开始');
        await this.requestGetUserBalanceList().catch(() => {});
        this.money = Number(this.userBalance || localStorage.getItem('userBalance') || 0);
        console.debug('[Withdraw] 当前余额', this.money);
        await this.requestWithdrawConfig();
        console.debug('[Withdraw] withdrawConfig', this.withdrawConfig);
        this.populateConfig();
        await this.fetchWithdrawLimit();
        await this.fetchFeeByType();
        await this.requestSessionToken();
        await this.fetchWithdrawOpen();
      } catch (error) {
        console.error(error);
        console.error('[Withdraw] initialize 失败', error);
      }
    },
    populateConfig() {
      const config = this.withdrawConfig || {};
      const crypto = Array.isArray(config.cryptoOptions) ? config.cryptoOptions : [];
      const bank = Array.isArray(config.bankOptions) ? config.bankOptions : [];

      this.cryptoOptions = crypto.map((item) => {
        const price = Number(item.price || 1);
        this.coinPriceMap[item.coin] = price;
        return {
          coin: item.coin,
          price,
          networks: Array.isArray(item.networks) ? item.networks : [],
        };
      });

      this.bankOptions = bank.map((item) => {
        const rate = Number(item.outRate || 0);
        if (item.currency) {
          this.bankRateMap[item.currency] = rate;
        }
        return {
          currency: item.currency,
          outRate: rate,
          remark: item.remark,
        };
      });

      if (!this.cryptoOptions.length && this.bankOptions.length) {
        this.withdrawType = 'bank';
      }

      this.applyDefaults();
      this.quoteArrivalUnit = this.withdrawType === 'crypto'
        ? (this.formCrypto.coin || 'USDT')
        : (this.formBank.currency || '--');
      this.calculateQuote();
    },
    applyDefaults() {
      if (this.cryptoOptions.length) {
        if (!this.formCrypto.coin) {
          this.formCrypto.coin = this.cryptoOptions[0].coin;
        }
        if (!this.networkOptions.includes(this.formCrypto.network)) {
          this.formCrypto.network = this.networkOptions[0] || '';
        }
      }
      if (this.bankOptions.length) {
        if (!this.formBank.currency) {
          this.formBank.currency = this.bankOptions[0].currency;
        }
      }
    },
    async fetchWithdrawOpen() {
      try {
        const { data } = await Widerrufsfrist();
        this.withdrawOpenData = data || {};
        console.debug('[Withdraw] withdraw_open 接口返回', data);
        if (data && data.existWithdrawAddress) {
          if (data.coinType && !this.cryptoOptions.find((item) => item.coin === data.coinType)) {
            this.cryptoOptions.unshift({ coin: data.coinType, price: 1, networks: data.chainName ? [data.chainName] : [] });
            this.coinPriceMap[data.coinType] = 1;
          }
          this.formCrypto.address = data.existWithdrawAddress;
          this.formCrypto.coin = data.coinType || this.formCrypto.coin;
          this.formCrypto.network = data.chainName || this.formCrypto.network;
          this.addressReadonly = !!data.openWithdrawAddressBinding;
          this.quoteArrivalUnit = this.formCrypto.coin || 'USDT';
          await this.fetchFeeByType();
        }
        if (data && data.openWithdrawAddressBinding) {
          if (!data.existWithdrawAddress || !data.chainName) {
            this.openBindingDialog();
          }
        } else {
          this.addressReadonly = false;
        }
      } catch (error) {
        console.error(error);
      }
    },
    openBindingDialog() {
      this.bindingForm.coin = this.cryptoOptions[0] ? this.cryptoOptions[0].coin : '';
      this.bindingForm.network = this.bindingNetworks[0] || '';
      this.bindingForm.address = '';
      this.bindingVisible = true;
    },
    async bindWithdrawAddress() {
      this.$refs.bindingFormRef.validate(async (valid) => {
        if (!valid) {
          return;
        }
        try {
          await BindWithdrawAddress({
            coin: this.bindingForm.coin,
            blockchain_name: this.bindingForm.network,
            channel_address: this.bindingForm.address,
          });
          this.$message.success(this.$t('message.home.绑定成功'));
          this.formCrypto.coin = this.bindingForm.coin;
          this.formCrypto.network = this.bindingForm.network;
          this.formCrypto.address = this.bindingForm.address;
          this.addressReadonly = true;
          this.quoteArrivalUnit = this.formCrypto.coin || 'USDT';
          await this.fetchFeeByType();
          this.bindingVisible = false;
        } catch (error) {
          console.error(error);
        }
      });
    },
    async fetchWithdrawLimit() {
      try {
        const response = await WithdrawLimitConfigApi();
        const payload = response && response.data ? response.data : {};
        const min = Number(payload.withdrawAmountMin || 0);
        const rawMax = Number(payload.withdrawAmountMax || 0);
        console.debug('[Withdraw] 提现额度配置', payload, '解析后的最小值/最大值', min, rawMax);
        this.limitConfig = {
          min,
          rawMax,
          max: rawMax,
        };
        this.limitConfigLoaded = true;
        this.refreshLimitMax();
      } catch (error) {
        console.error(error);
        console.debug('[Withdraw] 提现额度读取失败，使用默认值');
        this.limitConfig = {
          min: 0,
          max: 0,
          rawMax: 0,
        };
        this.limitConfigLoaded = false;
      }
    },
    async fetchFeeByType() {
      let channel;
      if (this.withdrawType === 'bank') {
        channel = BANK_CHANNEL;
      } else {
        channel = (this.formCrypto.coin || 'USDT').toUpperCase();
      }
      try {
        console.debug('[Withdraw] fetchFeeByType 请求通道', channel);
        await this.requestWithdrawFee(channel);
        this.calculateQuote();
      } catch (error) {
        console.error(error);
      }
    },
    resetFormsForType() {
      if (this.withdrawType === 'crypto') {
        this.formCrypto.amount = '';
        if (this.cryptoOptions.length) {
          this.formCrypto.coin = this.cryptoOptions[0].coin;
          this.formCrypto.network = this.networkOptions[0] || '';
        }
        if (!this.addressReadonly) {
          this.formCrypto.address = '';
        }
        this.quoteArrivalUnit = this.formCrypto.coin || 'USDT';
      } else {
        this.formBank.amount = '';
        this.formBank.bankName = '';
        this.formBank.bankUserName = '';
        this.formBank.bankCardNo = '';
        this.formBank.bankAddress = '';
        this.formBank.swiftCode = '';
        if (this.bankOptions.length) {
          this.formBank.currency = this.bankOptions[0].currency;
        }
        this.quoteArrivalUnit = this.formBank.currency || '--';
      }
      this.calculateQuote();
      this.$nextTick(() => {
        if (this.$refs.cryptoFormRef) {
          this.$refs.cryptoFormRef.clearValidate();
        }
        if (this.$refs.bankFormRef) {
          this.$refs.bankFormRef.clearValidate();
        }
      });
    },
    handleCoinChange() {
      if (!this.networkOptions.includes(this.formCrypto.network)) {
        this.formCrypto.network = this.networkOptions[0] || '';
      }
      this.quoteArrivalUnit = this.formCrypto.coin || 'USDT';
      this.fetchFeeByType();
    },
    handleBindingCoinChange() {
      if (!this.bindingNetworks.includes(this.bindingForm.network)) {
        this.bindingForm.network = this.bindingNetworks[0] || '';
      }
    },
    handleBankCurrencyChange() {
      this.quoteArrivalUnit = this.formBank.currency || '--';
      this.fetchFeeByType();
    },
    sanitizeCryptoAmount(value) {
      if (Number(value) < 0) {
        this.formCrypto.amount = '';
      }
      this.calculateQuote();
    },
    sanitizeBankAmount(value) {
      if (Number(value) < 0) {
        this.formBank.amount = '';
      }
      this.calculateQuote();
    },
    calculateQuote() {
      const amountSource = this.withdrawType === 'crypto' ? this.formCrypto.amount : this.formBank.amount;
      const amount = Number(amountSource);
      const unitFallback = this.withdrawType === 'crypto' ? (this.formCrypto.coin || 'USDT') : (this.formBank.currency || '--');
      if (!amount || amount <= 0) {
        this.quoteFee = '0.00';
        this.quoteArrival = '0.00';
        this.quoteArrivalUnit = unitFallback;
        console.debug('[Withdraw] calculateQuote 数量无效，重置报价', amountSource);
        return;
      }
      const rate = Number(this.withdrawFee || 0);
      const fee = rate > 0 ? accTimes(amount, rate) : 0;
      const netUsdt = Math.max(accMinus(amount, fee), 0);
      let arrival = 0;
      let unit = unitFallback;
      if (this.withdrawType === 'crypto') {
        const price = this.selectedCoinPrice || 1;
        arrival = price ? accDiv(netUsdt, price) : 0;
        unit = this.formCrypto.coin || 'USDT';
      } else {
        const bankRate = this.selectedBankRate || 0;
        arrival = accTimes(netUsdt, bankRate);
        unit = this.formBank.currency || '--';
      }
      this.quoteFee = this.formatAmountWithPrecision(fee);
      this.quoteArrival = this.formatAmountWithPrecision(arrival);
      const fallbackText = unitFallback || '--';
      const normalizedUnit = (unit ? String(unit) : String(fallbackText)).toUpperCase();
      this.quoteArrivalUnit = normalizedUnit || fallbackText;
      console.debug('[Withdraw] calculateQuote 结果', {
        amountSource,
        amount,
        fee,
        netUsdt,
        arrival,
        unit: this.quoteArrivalUnit,
      });
    },
    copy(text) {
      if (emptyStr(text)) {
        return;
      }
      copyTextToClipboard(text);
      this.$notify({
        title: this.$t('message.home.成功'),
        message: this.$t('message.home.复制成功'),
        type: 'success',
      });
    },
    submitCrypto() {
      this.$refs.cryptoFormRef.validate((valid) => {
        if (!valid) {
          return;
        }
        console.debug('[Withdraw] submitCrypto 校验通过，准备打开资金密码弹窗');
        this.payModalShow = true;
      });
    },
    submitBank() {
      this.$refs.bankFormRef.validate((valid) => {
        if (!valid) {
          return;
        }
        console.debug('[Withdraw] submitBank 校验通过，准备打开资金密码弹窗');
        this.payModalShow = true;
      });
    },
    async payCallback(password, successCallback, failCallback) {
      const params = this.collectSubmitParams(password);
      console.debug('[Withdraw] payCallback 收集参数', params);
      try {
        await this.requesWithdraw(params);
        this.$notify({
          title: this.$t('message.home.成功'),
          message: this.$t('message.home.订单提交成功'),
          type: 'success',
        });
        this.payModalShow = false;
        successCallback && successCallback();
        this.goBack();
      } catch (error) {
        failCallback && failCallback();
        this.payModalShow = false;
      }
    },
    collectSubmitParams(password) {
      const base = {
        session_token: this.sessionToken,
        amount: this.withdrawType === 'crypto' ? this.formCrypto.amount : this.formBank.amount,
        safeword: password,
      };
     console.debug('[Withdraw] collectSubmitParams base', base, 'withdrawType', this.withdrawType);
     if (this.withdrawType === 'crypto') {
       return {
         ...base,
         from: this.formCrypto.address,
         channel: 'USDT',
          withdrawCoin: this.formCrypto.coin ? this.formCrypto.coin.toUpperCase() : '',
          blockchainName: this.formCrypto.network ? this.formCrypto.network.toUpperCase() : '',
       };
      }
      return {
        ...base,
        from: '',
        channel: BANK_CHANNEL,
        withdrawCurrency: this.formBank.currency ? this.formBank.currency.toUpperCase() : '',
        bankName: this.formBank.bankName,
        bankUserName: this.formBank.bankUserName,
        bankCardNo: this.formBank.bankCardNo,
        bankAddress: this.formBank.bankAddress,
        swiftCode: this.formBank.swiftCode,
      };
    },
    formatAmountWithPrecision(value) {
      const num = Number(value);
      if (!num || Number.isNaN(num) || num <= 0) {
        return '0.00';
      }
      const fixed = num.toFixed(6);
      let trimmed = fixed.replace(/0+$/, '');
      if (trimmed.endsWith('.')) {
        trimmed = trimmed.slice(0, -1);
      }
      if (!trimmed.includes('.')) {
        return `${trimmed}.00`;
      }
      const decimals = trimmed.split('.')[1].length;
      if (decimals < 2) {
        return `${trimmed}${'0'.repeat(2 - decimals)}`;
      }
      return trimmed;
    },
    goBack() {
      this.$router.push('/userInfo/money-package');
    },
  },
};
</script>

<style lang="scss" scoped>
.withdraw-page {
  width: 520px;

  .page-title {
    display: flex;
    align-items: center;
    font-size: 16px;
    color: #333;
    cursor: pointer;
    margin-bottom: 20px;

    i {
      margin-right: 8px;
    }
  }

  .withdraw-form {
    margin-top: 10px;
  }

  .wallet-address {
    position: relative;

    .copy-btn {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 12px;
      color: var(--color-main);
      cursor: pointer;
      user-select: none;

      &.disabled {
        color: #ccc;
        cursor: not-allowed;
      }
    }
  }

  .field-helper {
    margin-top: 6px;
    font-size: 12px;
    color: var(--color-subtitle);
  }

  .highlight-text {
    font-size: 13px;
    font-weight: 600;
    color: #32a852;
  }

  .info-display {
    ::v-deep(.el-input__inner) {
      background: #f5f7fa;
      color: #333;
      font-weight: 500;
      padding-right: 100px;
    }

    ::v-deep(.el-input__suffix) {
      right: 12px;
      display: flex;
      align-items: center;
      height: 100%;
      padding: 0;
    }
  }

  .info-display--double {
    ::v-deep(.el-input__inner) {
      padding-right: 160px;
    }
  }

  .amount-input {
    ::v-deep(.el-input__inner) {
      padding-right: 120px;
    }

    ::v-deep(.el-input__suffix) {
      right: 12px;
      display: flex;
      align-items: center;
      height: 100%;
      padding: 0;
    }
  }

  .input-suffix-tags {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .input-tag {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 52px;
    padding: 4px 10px;
    border-radius: 12px;
    background: #e9f8ed;
    border: 1px solid #c6eccf;
    color: #32a852;
    font-size: 12px;
    font-weight: 600;
    line-height: 1;
  }

  .binding-tip {
    color: #ff4d4f;
    margin-top: 8px;
    font-size: 12px;
  }
}

.withdraw-tabs ::v-deep(.el-tabs__nav-wrap::after) {
  height: 0;
}
</style>
