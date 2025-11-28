<template>
  <el-dialog
    custom-class="wallet-dialog withdraw-dialog"
    :title="$t('message.home.withdraw')"
    :center="true"
    :visible.sync="dialogVisible"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <el-form
      ref="withdrawForm"
      label-position="top"
      :model="form"
      :rules="rules"
      v-loading="httpLoading"
    >
      <div class="dialog-toolbar">
        <div class="right" @click="withdrawRecordVisible = true">
          {{ $t('message.home.records') }}
        </div>
      </div>

      <el-form-item :label="$t('message.home.withdraw')">
        <el-radio-group v-model="withdrawType" size="small">
          <el-radio-button label="crypto">
            {{ $t('message.home.加密货币') }}
          </el-radio-button>
          <el-radio-button label="bank">
            {{ $t('message.home.银行卡') }}
          </el-radio-button>
        </el-radio-group>
      </el-form-item>

      <template v-if="withdrawType === 'crypto'">
        <el-form-item :label="$t('message.home.cryptoCoinPlaceholder')" prop="cryptoCoin">
          <el-select
            v-model="form.cryptoCoin"
            placeholder="$t('message.home.cryptoCoinPlaceholder')"
            filterable
            @change="handleCoinChange"
          >
            <el-option
              v-for="item in cryptoOptions"
              :key="item.coin"
              :label="item.coin"
              :value="item.coin"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('message.home.blockchainNetwork')" prop="network">
          <el-select
            v-model="form.network"
            :placeholder="$t('message.home.cryptoNetworkPlaceholder')"
            filterable
            @change="calculateQuote"
          >
            <el-option
              v-for="item in networkOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('message.home.withdrawAddress')" prop="address" class="wallet-address">
          <el-input
            v-model="form.address"
            :placeholder="$t('message.home.withdrawInputTips')"
          />
          <span
            :class="{
              'copy-btn': true,
              disabled: isCopyDisabled,
            }"
            @click="copy"
          >
            {{ $t('message.home.copy') }}
          </span>
        </el-form-item>
      </template>

      <template v-else>
        <el-form-item :label="$t('message.home.bankCurrencyLabel')" prop="bankCurrency">
          <el-select
            v-model="form.bankCurrency"
            :placeholder="$t('message.home.bankCurrencyPlaceholder')"
            filterable
            @change="calculateQuote"
          >
            <el-option
              v-for="item in bankOptions"
              :key="item.currency"
              :label="item.currency"
              :value="item.currency"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('message.home.bankBankLabel')" prop="bankName">
          <el-input
            v-model="form.bankName"
            :placeholder="$t('message.home.bankBankLabel')"
          />
        </el-form-item>
        <el-form-item :label="$t('message.home.bankBeneficiaryName')" prop="bankUserName">
          <el-input
            v-model="form.bankUserName"
            :placeholder="$t('message.home.bankBeneficiaryName')"
          />
        </el-form-item>
        <el-form-item :label="$t('message.home.银行卡号')" prop="bankCardNo">
          <el-input
            v-model="form.bankCardNo"
            :placeholder="$t('message.home.请输入银行卡号')"
          />
        </el-form-item>
        <el-form-item :label="$t('message.home.bankAddress')">
          <el-input
            v-model="form.bankAddress"
            :placeholder="$t('message.home.bankAddress')"
          />
        </el-form-item>
        <el-form-item :label="$t('message.home.bankSwift')">
          <el-input
            v-model="form.swiftCode"
            :placeholder="$t('message.home.bankSwift')"
          />
        </el-form-item>
      </template>

      <el-form-item :label="$t('message.home.quantity')" prop="amount">
        <el-input
          v-model="form.amount"
          maxlength="12"
          type="number"
          :placeholder="$t('message.home.enterTips')"
          @input="handleAmountInput"
        >
          <template slot="append">USDT</template>
        </el-input>
      </el-form-item>

      <div class="withdraw-summary">
        <div class="summary-item">
          {{ $t('message.home.余额') }}:
          {{ numberFormat(userBalance) }} USDT
          <span v-if="balanceInTarget">
            ≈ {{ balanceInTarget }}
          </span>
        </div>
        <div class="summary-item">
          {{ $t('message.home.预计到账') }}:
          {{ arrivalDisplay }}
        </div>
        <div class="summary-item">
          {{ $t('message.home.handlingFee') }}:
          {{ feeDisplay }}
        </div>
      </div>

      <el-form-item>
        <el-button class="submit-btn" type="primary" @click="withdraw">
          {{ $t('message.home.confirm') }}
        </el-button>
      </el-form-item>
    </el-form>

    <EsPayModal
      v-model="payModalShow"
      :payCallback="payCallback"
      :payLoading="btnLoading"
    />
    <EsWidthdrawRecordDialog v-model="withdrawRecordVisible" />
  </el-dialog>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import EsPayModal from "@/page/settlementPage/payModal";
import EsWidthdrawRecordDialog from "./widthdrawRecordDialog";
import { copyTextToClipboard, emptyStr, numberFormat } from "@/util";
import { accTimes, accMinus, accDiv } from "@/util/math";

const DEFAULT_TYPE = "crypto";

export default {
  name: "withdraw-dialog",
  components: { EsPayModal, EsWidthdrawRecordDialog },
  props: {
    value: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      dialogVisible: this.value || false,
      withdrawType: DEFAULT_TYPE,
      form: {
        cryptoCoin: "",
        network: "",
        address: "",
        amount: "",
        bankCurrency: "",
        bankName: "",
        bankUserName: "",
        bankCardNo: "",
        bankAddress: "",
        swiftCode: "",
      },
      rules: {
        cryptoCoin: [
          {
            required: true,
            message: this.$t("message.home.cryptoCoinPlaceholder"),
            trigger: "change",
          },
        ],
        network: [
          {
            required: true,
            message: this.$t("message.home.cryptoNetworkPlaceholder"),
            trigger: "change",
          },
        ],
        address: [
          {
            required: true,
            message: this.$t("message.home.withdrawInputTips"),
            trigger: "blur",
          },
        ],
        amount: [
          {
            required: true,
            message: this.$t("message.home.pleaseEnterQuantity"),
            trigger: "blur",
          },
          {
            validator: (rule, value, callback) => {
              if (Number(value) > this.userBalance) {
                callback(this.$t("message.home.validatorMaxNumber"));
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
        bankCurrency: [
          {
            required: true,
            message: this.$t("message.home.bankCurrencyPlaceholder"),
            trigger: "change",
          },
        ],
        bankName: [
          {
            required: true,
            message: this.$t("message.home.bankBankLabel"),
            trigger: "blur",
          },
        ],
        bankUserName: [
          {
            required: true,
            message: this.$t("message.home.bankBeneficiaryName"),
            trigger: "blur",
          },
        ],
        bankCardNo: [
          {
            required: true,
            message: this.$t("message.home.请输入银行卡号"),
            trigger: "blur",
          },
        ],
      },
      cryptoOptions: [],
      bankOptions: [],
      coinPriceMap: {},
      bankRateMap: {},
      feeRate: 0,
      feeAmount: 0,
      arrivalAmount: 0,
      payModalShow: false,
      withdrawRecordVisible: false,
      password: "",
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
      if (!this.form.cryptoCoin) {
        return [];
      }
      const match = this.cryptoOptions.find(
        (item) => item.coin === this.form.cryptoCoin
      );
      return match ? match.networks : [];
    },
    selectedCoinPrice() {
      const coin = this.form.cryptoCoin;
      if (!coin) {
        return 1;
      }
      return Number(this.coinPriceMap[coin]) || 1;
    },
    selectedBankRate() {
      const currency = this.form.bankCurrency;
      if (!currency) {
        return 0;
      }
      return Number(this.bankRateMap[currency]) || 0;
    },
    balanceInTarget() {
      if (!this.userBalance) {
        return "";
      }
      if (this.withdrawType === "crypto") {
        const price = this.selectedCoinPrice;
        if (!price) {
          return "";
        }
        const value = accDiv(this.userBalance, price);
        return `${numberFormat(value)} ${this.form.cryptoCoin}`;
      }
      const rate = this.selectedBankRate;
      if (!rate) {
        return "";
      }
      const value = accTimes(this.userBalance, rate);
      return `${numberFormat(value)} ${this.form.bankCurrency}`;
    },
    arrivalUnit() {
      if (this.withdrawType === "crypto") {
        return this.form.cryptoCoin || "USDT";
      }
      return this.form.bankCurrency || "";
    },
    arrivalDisplay() {
      if (!Number(this.arrivalAmount)) {
        return "--";
      }
      return `${numberFormat(this.arrivalAmount)} ${this.arrivalUnit}`;
    },
    feeDisplay() {
      if (!Number(this.feeAmount)) {
        return `0 USDT`;
      }
      return `${numberFormat(this.feeAmount)} USDT`;
    },
    feePercent() {
      return Number(this.withdrawFee || 0) * 100;
    },
    isCopyDisabled() {
      return emptyStr(this.form.address);
    },
  },
  watch: {
    value(val) {
      if (!val) {
        this.resetForm();
      }
      this.dialogVisible = val;
    },
    dialogVisible(val) {
      if (val !== this.value) {
        this.$emit("input", val);
      }
      if (val) {
        this.openDialog();
      } else {
        this.resetForm();
      }
    },
    withdrawType() {
      this.applyDefaults();
      this.fetchFeeRate();
    },
    "form.cryptoCoin"() {
      if (this.withdrawType === "crypto") {
        if (!this.networkOptions.includes(this.form.network)) {
          this.form.network = this.networkOptions[0] || "";
        }
        this.calculateQuote();
      }
    },
    "form.network"() {
      if (this.withdrawType === "crypto") {
        this.calculateQuote();
      }
    },
    "form.bankCurrency"() {
      if (this.withdrawType === "bank") {
        this.calculateQuote();
      }
    },
    "form.amount"() {
      this.calculateQuote();
    },
    withdrawFee() {
      this.calculateQuote();
    },
  },
  methods: {
    ...mapActions("withdraw", [
      "requestSessionToken",
      "requestWithdrawFee",
      "requesWithdraw",
      "requestWithdrawConfig",
    ]),
    numberFormat,
    async openDialog() {
      try {
        await this.requestWithdrawConfig();
        this.populateConfig();
        await this.fetchFeeRate();
        await this.requestSessionToken();
      } catch (error) {
        console.error(error);
      } finally {
        this.calculateQuote();
      }
    },
    populateConfig() {
      const config = this.withdrawConfig || {};
      const crypto = Array.isArray(config.cryptoOptions)
        ? config.cryptoOptions
        : [];
      const bank = Array.isArray(config.bankOptions)
        ? config.bankOptions
        : [];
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
      this.applyDefaults();
    },
    applyDefaults() {
      if (this.withdrawType === "crypto") {
        if (!this.cryptoOptions.length) {
          this.form.cryptoCoin = "";
          this.form.network = "";
        } else {
          this.form.cryptoCoin =
            this.form.cryptoCoin || this.cryptoOptions[0].coin;
          const networks = this.networkOptions;
          this.form.network = networks[0] || "";
        }
        this.form.bankCurrency = "";
        this.form.bankName = "";
        this.form.bankUserName = "";
        this.form.bankCardNo = "";
        this.form.bankAddress = "";
        this.form.swiftCode = "";
      } else {
        if (!this.bankOptions.length) {
          this.form.bankCurrency = "";
        } else if (!this.form.bankCurrency) {
          this.form.bankCurrency = this.bankOptions[0].currency;
        }
        this.form.cryptoCoin = "";
        this.form.network = "";
        this.form.address = "";
      }
      this.form.amount = "";
      this.calculateQuote();
    },
    async fetchFeeRate() {
      const channel = this.withdrawType === "bank" ? "bank" : "USDT";
      try {
        await this.requestWithdrawFee(channel);
      } catch (error) {
        console.error(error);
      }
    },
    handleCoinChange() {
      if (!this.networkOptions.includes(this.form.network)) {
        this.form.network = this.networkOptions[0] || "";
      }
      this.calculateQuote();
    },
    handleAmountInput(value) {
      if (Number(value) < 0) {
        this.form.amount = "";
      }
      this.calculateQuote();
    },
    calculateQuote() {
      const amount = Number(this.form.amount);
      if (!amount || amount <= 0) {
        this.feeAmount = 0;
        this.arrivalAmount = 0;
        return;
      }
      const rate = Number(this.withdrawFee || 0);
      const fee = accTimes(amount, rate);
      const netUsdt = Math.max(accMinus(amount, fee), 0);
      let arrival = 0;
      if (this.withdrawType === "crypto") {
        const price = this.selectedCoinPrice || 1;
        arrival = price ? accDiv(netUsdt, price) : 0;
      } else {
        const outRate = this.selectedBankRate || 0;
        arrival = accTimes(netUsdt, outRate);
      }
      this.feeAmount = fee;
      this.arrivalAmount = arrival;
    },
    withdraw() {
      this.$refs.withdrawForm.validate((valid) => {
        if (!valid) {
          return;
        }
        if (Number(this.form.amount) <= 0) {
          this.$message.warning(this.$t("message.home.pleaseEnterQuantity"));
          return;
        }
        this.payModalShow = true;
      });
    },
    async payCallback(password, successCallBack, failCallBack) {
      this.password = password;
      const params = this.collectSubmitParams();
      try {
        await this.requesWithdraw(params);
        this.$notify({
          title: this.$t("message.home.successTips"),
          message: this.$t("message.home.withdrawSuccess"),
          type: "success",
        });
        this.$emit("input", false);
        successCallBack && successCallBack();
      } catch (error) {
        failCallBack && failCallBack();
      }
    },
    collectSubmitParams() {
      const base = {
        session_token: this.sessionToken,
        amount: this.form.amount,
        safeword: this.password,
      };
      if (this.withdrawType === "crypto") {
        return {
          ...base,
          from: this.form.address,
          channel: "USDT",
          withdrawCoin: this.form.cryptoCoin,
          blockchainName: this.form.network,
        };
      }
      return {
        ...base,
        from: "",
        channel: "bank",
        withdrawCurrency: this.form.bankCurrency,
        bankName: this.form.bankName,
        bankUserName: this.form.bankUserName,
        bankCardNo: this.form.bankCardNo,
        bankAddress: this.form.bankAddress,
        swiftCode: this.form.swiftCode,
      };
    },
    copy() {
      if (this.isCopyDisabled) {
        return;
      }
      copyTextToClipboard(this.form.address);
      this.$notify({
        title: this.$t("message.home.successTips"),
        message: this.$t("message.home.copySuccess"),
        type: "success",
      });
    },
    resetForm() {
      this.withdrawType = DEFAULT_TYPE;
      this.form = {
        cryptoCoin: "",
        network: "",
        address: "",
        amount: "",
        bankCurrency: "",
        bankName: "",
        bankUserName: "",
        bankCardNo: "",
        bankAddress: "",
        swiftCode: "",
      };
      this.payModalShow = false;
      this.withdrawRecordVisible = false;
      this.feeAmount = 0;
      this.arrivalAmount = 0;
      this.password = "";
      if (this.$refs.withdrawForm) {
        this.$refs.withdrawForm.resetFields();
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.withdraw-dialog {
  .dialog-toolbar {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 10px;

    .right {
      cursor: pointer;
      font-size: 12px;
      color: var(--color-main);
    }
  }

  .wallet-address {
    position: relative;

    .copy-btn {
      position: absolute;
      right: 10px;
      bottom: 8px;
      font-size: 12px;
      color: var(--color-main);
      cursor: pointer;
      &.disabled {
        color: #ccc;
        cursor: not-allowed;
      }
    }
  }

  .withdraw-summary {
    margin: 12px 0 24px;
    padding: 12px;
    background: #f6f8fb;
    border-radius: 6px;
    font-size: 12px;
    color: var(--color-subtitle);
    line-height: 20px;

    .summary-item + .summary-item {
      margin-top: 4px;
    }
  }

  .submit-btn {
    width: 100%;
  }
}
</style>
