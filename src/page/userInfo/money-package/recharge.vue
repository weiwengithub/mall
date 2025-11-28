<template>
  <div class="recharge-page">
    <div class="page-title" @click="goBack">
      <i class="el-icon-arrow-left"></i>
      {{ $t("message.home.myPurse") }}/{{ $t("message.home.recharge") }}
    </div>

    <el-tabs
      v-model="activeTab"
      class="recharge-tabs"
      :before-leave="handleBeforeTabLeave"
    >
      <el-tab-pane :label="$t('message.home.cryptoTab')" name="crypto">
        <el-form
          ref="cryptoFormRef"
          label-position="top"
          :model="cryptoForm"
          :rules="cryptoRules"
          v-loading="loading"
        >
          <el-form-item :label="$t('message.home.cryptoCoinPlaceholder')" prop="coin">
            <el-select
              v-model="cryptoForm.coin"
              :placeholder="$t('message.home.cryptoCoinPlaceholder')"
              @change="handleCryptoCoinChange"
            >
              <el-option
                v-for="coin in cryptoCoins"
                :key="coin"
                :label="coin"
                :value="coin"
              />
            </el-select>
          </el-form-item>

          <el-form-item :label="$t('message.home.blockchainNetwork')" prop="networkId">
            <el-select
              v-model="cryptoForm.networkId"
              :placeholder="$t('message.home.cryptoNetworkPlaceholder')"
              @change="handleCryptoNetworkChange"
            >
              <el-option
                v-for="network in cryptoNetworks"
                :key="network.id"
                :label="`${network.coin}-${network.blockchain_name}`"
                :value="network.id"
              />
            </el-select>
          </el-form-item>

          <div class="qr-section" v-if="currentCryptoNetwork">
            <div class="qr-preview">
              <VueQr
                v-if="currentCryptoNetwork.address"
                :size="132"
                :text="currentCryptoNetwork.address"
                :margin="0"
              />
              <div v-else class="qr-placeholder">
                {{ $t("message.home.noData") }}
              </div>
            </div>
            <el-button type="primary" @click="handleSaveQr" :disabled="!currentCryptoNetwork.address">
              {{ $t("message.home.saveQr") }}
            </el-button>
          </div>

          <el-form-item
            :label="$t('message.home.rechargeAddress')"
            prop="address"
          >
            <el-input
              v-model="cryptoAddressDisplay"
              disabled
              :placeholder="$t('message.home.cryptoAddressPlaceholder')"
            />
            <span
              class="copy-btn"
              :class="{ disabled: emptyStr(cryptoAddressDisplay) }"
              @click="handleCopy(cryptoAddressDisplay)"
            >
              {{ $t("message.home.copy") }}
            </span>
          </el-form-item>

          <el-form-item :label="$t('message.home.quantity')" prop="amount">
            <el-input
              v-model="cryptoForm.amount"
              type="number"
              :placeholder="$t('message.home.pleaseEnterAmount')"
            />
          </el-form-item>

          <el-form-item :label="expectedArrivalLabel">
            <el-input :value="cryptoExpectedArrival" disabled placeholder="--" />
          </el-form-item>

          <el-form-item
            :label="$t('message.home.uploadTips')"
            prop="image"
            class="upload-field"
          >
            <el-upload
              :action="UploadApi"
              :data="uploadParams"
              :show-file-list="false"
              :on-success="(res) => handleUploadSuccess('crypto', res)"
              :on-error="handleUploadError"
              :before-upload="handleBeforeUpload"
              accept=".jpg,.jpeg,.png,.bmp,.pdf,.JPG,.JPEG,.PNG,.BMP,.PDF"
            >
              <img
                v-if="cryptoForm.image"
                :src="cryptoForm.image"
                class="upload-preview"
                alt="voucher"
              />
              <div v-else class="upload-placeholder">
                {{ $t("message.home.clickUpload") }}
              </div>
            </el-upload>
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              :loading="submitting"
              @click="submitCrypto"
              class="submit-btn"
            >
              {{ $t("message.home.btnSure") }}
            </el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane
        v-if="showBankTab"
        :label="$t('message.home.bankTab')"
        name="bank"
      >
        <el-form
          v-if="bankConfigs.length"
          ref="bankFormRef"
          label-position="top"
          :model="bankForm"
          :rules="bankRules"
        >
          <el-form-item :label="$t('message.home.bankCurrencyLabel')" prop="currency">
            <el-select
              v-model="bankForm.currency"
              :placeholder="$t('message.home.bankCurrencyPlaceholder')"
              @change="handleBankCurrencyChange"
            >
              <el-option
                v-for="currency in bankCurrencies"
                :key="currency"
                :label="currency"
                :value="currency"
              />
            </el-select>
          </el-form-item>

          <el-form-item :label="$t('message.home.bankBankLabel')" prop="configId">
            <el-select
              v-model="bankForm.configId"
              :placeholder="$t('message.home.bankBankLabel')"
              @change="handleBankChange"
            >
              <el-option
                v-for="item in bankOptions"
                :key="item.id"
                :label="item.bankName"
                :value="item.id"
              />
            </el-select>
          </el-form-item>

          <div v-if="currentBankConfig" class="bank-info-card">
            <div class="bank-info-row">
              <span class="label">{{ $t("message.home.bankBeneficiaryName") }}：</span>
              <span class="value">{{ currentBankConfig.receiverName || "--" }}</span>
              <el-button type="text" @click="handleCopy(currentBankConfig.receiverName)">
                {{ $t("message.home.copy") }}
              </el-button>
            </div>
            <div class="bank-info-row">
              <span class="label">{{ $t("message.home.bankAccount") }}：</span>
              <span class="value">{{ currentBankConfig.receiverAccount || "--" }}</span>
              <el-button type="text" @click="handleCopy(currentBankConfig.receiverAccount)">
                {{ $t("message.home.copy") }}
              </el-button>
            </div>
            <div class="bank-info-row">
              <span class="label">{{ $t("message.home.bankSwift") }}：</span>
              <span class="value">{{ currentBankConfig.swiftCode || "--" }}</span>
              <el-button type="text" @click="handleCopy(currentBankConfig.swiftCode)">
                {{ $t("message.home.copy") }}
              </el-button>
            </div>
            <div class="bank-info-row">
              <span class="label">{{ $t("message.home.bankAddress") }}：</span>
              <span class="value">{{ currentBankConfig.bankAddress || "--" }}</span>
              <el-button type="text" @click="handleCopy(currentBankConfig.bankAddress)">
                {{ $t("message.home.copy") }}
              </el-button>
            </div>
            <div class="bank-info-row" v-if="currentBankConfig.remark">
              <span class="label">{{ $t("message.home.bankRemark") }}：</span>
              <span class="value">{{ currentBankConfig.remark }}</span>
              <el-button type="text" @click="handleCopy(currentBankConfig.remark)">
                {{ $t("message.home.copy") }}
              </el-button>
            </div>
          </div>

          <el-form-item :label="$t('message.home.充值金额')" prop="amount">
            <el-input
              v-model="bankForm.amount"
              type="number"
              :placeholder="$t('message.home.bankAmountPlaceholder')"
            />
          </el-form-item>

          <el-form-item
            :label="$t('message.home.uploadTips')"
            class="upload-field"
            prop="image"
          >
            <el-upload
              :action="UploadApi"
              :data="uploadParams"
              :show-file-list="false"
              :on-success="(res) => handleUploadSuccess('bank', res)"
              :on-error="handleUploadError"
              :before-upload="handleBeforeUpload"
              accept=".jpg,.jpeg,.png,.bmp,.pdf,.JPG,.JPEG,.PNG,.BMP,.PDF"
            >
              <img
                v-if="bankForm.image"
                :src="bankForm.image"
                class="upload-preview"
                alt="voucher"
              />
              <div v-else class="upload-placeholder">
                {{ $t("message.home.clickUpload") }}
              </div>
            </el-upload>
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              :loading="submitting"
              @click="submitBank"
              class="submit-btn"
            >
              {{ $t("message.home.btnSure") }}
            </el-button>
          </el-form-item>
        </el-form>
        <el-empty v-else :description="$t('message.home.noData')" />
      </el-tab-pane>
    </el-tabs>

    <EsOnlineServiceView v-model="showOnlieService" />
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import VueQr from "vue-qr";
import { groupBy } from "lodash";
import {
  copyTextToClipboard,
  downloadImage,
  emptyStr,
  numberFormat,
} from "@/util";
import { UploadApi, getRechargeLimitConfigApi, getFeeApi } from "@/api";
import { ES_TOKEN } from "@/common";

export default {
  name: "MallRecharge",
  components: { VueQr },
  data() {
    return {
      activeTab: "crypto",
      loading: false,
      submitting: false,
      showOnlieService: false,
      UploadApi,
      uploadParams: {
        moduleName: "recharge",
        token: localStorage.getItem(ES_TOKEN),
      },
      cryptoForm: {
        coin: "",
        networkId: "",
        amount: "",
        image: "",
      },
      bankForm: {
        currency: "",
        configId: "",
        amount: "",
        image: "",
      },
      rechargeLimit: {
        min: 0,
        max: 0,
      },
      cryptoRates: {},
    };
  },
  computed: {
    ...mapGetters("recharge", [
      "sessionToken",
      "rechargeAddress",
      "bankConfigs",
      "bankSwitchValue",
    ]),
    emptyStr() {
      return emptyStr;
    },
    groupedCrypto() {
      const source = Array.isArray(this.rechargeAddress)
        ? this.rechargeAddress.filter((item) => !emptyStr(item.address))
        : [];
      return groupBy(source, "coin");
    },
    cryptoCoins() {
      return Object.keys(this.groupedCrypto);
    },
    cryptoNetworks() {
      return this.groupedCrypto[this.cryptoForm.coin] || [];
    },
    currentCryptoNetwork() {
      return this.cryptoNetworks.find(
        (item) => item.id === this.cryptoForm.networkId
      );
    },
    cryptoAddressDisplay() {
      return this.currentCryptoNetwork?.address || "";
    },
    cryptoRateValue() {
      const id = this.cryptoForm.networkId;
      if (id && this.cryptoRates[id] !== undefined) {
        return this.cryptoRates[id];
      }
      return Number(this.currentCryptoNetwork?.fee || 1);
    },
    expectedArrivalLabel() {
      const formatted = numberFormat(this.cryptoRateValue);
      return `${this.$t("message.home.expectedArrival")} (${this.$t("message.home.currentRate")} 1 : ${formatted})`;
    },
    cryptoExpectedArrival() {
      const amount = Number(this.cryptoForm.amount || 0);
      const fee = this.cryptoRateValue;
      if (!amount) {
        return "";
      }
      return numberFormat(amount * fee);
    },
    cryptoLimitMin() {
      if (this.currentCryptoNetwork?.recharge_limit_min >= 0) {
        return this.currentCryptoNetwork.recharge_limit_min;
      }
      return this.rechargeLimit.min;
    },
    cryptoLimitMax() {
      if (this.currentCryptoNetwork?.recharge_limit_max >= 0) {
        return this.currentCryptoNetwork.recharge_limit_max;
      }
      return this.rechargeLimit.max;
    },
    bankGrouped() {
      return groupBy(this.bankConfigs, "receiverCurrency");
    },
    bankCurrencies() {
      return Object.keys(this.bankGrouped);
    },
    bankOptions() {
      return this.bankGrouped[this.bankForm.currency] || [];
    },
    currentBankConfig() {
      return this.bankOptions.find((item) => item.id === this.bankForm.configId);
    },
    showBankTab() {
      if (this.bankSwitchValue === 2) {
        return this.bankConfigs.length >= 0;
      }
      if (this.bankSwitchValue === 1) {
        return this.bankConfigs.length > 0;
      }
      return false;
    },
    cryptoRules() {
      return {
        coin: [{ required: true, message: "请选择", trigger: "change" }],
        networkId: [{ required: true, message: "请选择", trigger: "change" }],
        amount: [
          { required: true, message: this.$t("message.home.pleaseEnterAmount"), trigger: "blur" },
        ],
        image: [
          { required: true, message: this.$t("message.home.uploadTips"), trigger: "change" },
        ],
      };
    },
    bankRules() {
      return {
        currency: [{ required: true, message: "请选择", trigger: "change" }],
        configId: [{ required: true, message: "请选择", trigger: "change" }],
        amount: [
          { required: true, message: this.$t("message.home.pleaseEnterAmount"), trigger: "blur" },
        ],
        image: [
          { required: true, message: this.$t("message.home.uploadTips"), trigger: "change" },
        ],
      };
    },
  },
  watch: {
    rechargeAddress() {
      this.setDefaultCryptoSelection();
    },
    bankConfigs() {
      this.setDefaultBankSelection();
    },
    showBankTab(val) {
      if (!val && this.activeTab === "bank") {
        this.activeTab = "crypto";
      }
    },
  },
  mounted() {
    this.initialize();
  },
  methods: {
    ...mapActions("recharge", [
      "requestSessionToken",
      "requesRecharge",
      "requestRechargeAddress",
      "requestBankConfigs",
    ]),
    async initialize() {
      this.loading = true;
      try {
        await Promise.all([
          this.requestRechargeAddress(),
          this.requestBankConfigs(),
          this.requestSessionToken(),
          this.fetchRechargeLimit(),
        ]);
        this.setDefaultCryptoSelection();
        this.setDefaultBankSelection();
      } catch (error) {
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    async fetchRechargeLimit() {
      try {
        const res = await getRechargeLimitConfigApi();
        if (res?.data) {
          this.rechargeLimit.min = Number(res.data.rechargeAmountMin || 0);
          this.rechargeLimit.max = Number(res.data.rechargeAmountMax || 0);
        }
      } catch (error) {
        console.error(error);
      }
    },
    setDefaultCryptoSelection() {
      if (this.cryptoCoins.length === 0) {
        this.cryptoForm.coin = "";
        this.cryptoForm.networkId = "";
        return;
      }
      if (!this.cryptoCoins.includes(this.cryptoForm.coin)) {
        this.cryptoForm.coin = this.cryptoCoins[0];
      }
      this.$nextTick(() => {
        if (
          this.cryptoNetworks.length > 0 &&
          !this.cryptoNetworks.some((item) => item.id === this.cryptoForm.networkId)
        ) {
          this.cryptoForm.networkId = this.cryptoNetworks[0].id;
        }
        this.refreshCryptoRate();
      });
    },
    setDefaultBankSelection() {
      if (!this.showBankTab) {
        this.bankForm.currency = "";
        this.bankForm.configId = "";
        return;
      }
      if (!this.bankCurrencies.includes(this.bankForm.currency)) {
        this.bankForm.currency = this.bankCurrencies[0];
      }
      this.$nextTick(() => {
        const options = this.bankOptions;
        if (options.length > 0 && !options.some((item) => item.id === this.bankForm.configId)) {
          this.bankForm.configId = options[0].id;
        }
      });
    },
    handleCryptoCoinChange() {
      this.cryptoForm.networkId = "";
      this.setDefaultCryptoSelection();
    },
    handleCryptoNetworkChange() {
      this.refreshCryptoRate();
    },
    handleBankCurrencyChange() {
      this.bankForm.configId = "";
      this.setDefaultBankSelection();
    },
    handleBankChange() {
      // placeholder for potential future logic
    },
    handleCopy(value) {
      if (emptyStr(value)) {
        return;
      }
      copyTextToClipboard(value);
      this.$message.success(this.$t("message.home.copySuccess"));
    },
    async refreshCryptoRate() {
      const network = this.currentCryptoNetwork;
      if (!network || !network.coin || !network.id) {
        return;
      }
      try {
        const resp = await getFeeApi(network.coin);
        const priceRaw = resp?.data?.price;
        const price = Number(priceRaw);
        const normalized = Number.isFinite(price) && price > 0 ? price : 1;
        this.$set(this.cryptoRates, network.id, normalized);
      } catch (error) {
        console.error(error);
      }
    },
    handleSaveQr() {
      const img = document.querySelector(".qr-section canvas");
      if (img && this.currentCryptoNetwork?.address) {
        downloadImage(img.toDataURL("image/png"));
      }
    },
    handleBeforeUpload() {
      this.$message.info(this.$t("message.home.uploading"));
    },
    handleUploadSuccess(type, response) {
      this.$message.close();
      const url = response?.data;
      if (!url) {
        this.$message.error(this.$t("message.home.uploadError"));
        return;
      }
      if (type === "crypto") {
        this.cryptoForm.image = url;
      } else if (type === "bank") {
        this.bankForm.image = url;
      }
      this.$message.success(this.$t("message.home.uploadSuccess"));
    },
    handleUploadError() {
      this.$message.close();
      this.$message.error(this.$t("message.home.uploadError"));
    },
    async submitCrypto() {
      if (!this.currentCryptoNetwork) {
        this.$message.error(this.$t("message.home.noData"));
        return;
      }
      this.$refs.cryptoFormRef.validate(async (valid) => {
        if (!valid) {
          return;
        }
        const amount = Number(this.cryptoForm.amount);
        if (this.cryptoLimitMin && amount < this.cryptoLimitMin) {
          this.$message.warning(
            `${this.$t("message.home.充值价值不得小于最小限额")}${this.cryptoLimitMin}`
          );
          return;
        }
        if (this.cryptoLimitMax && amount > this.cryptoLimitMax) {
          this.$message.warning(
            `${this.$t("message.home.充值价值不得大于最大限额")}${this.cryptoLimitMax}`
          );
          return;
        }

        const payload = {
          session_token: this.sessionToken,
          amount: this.cryptoForm.amount,
          from: "",
          blockchain_name: this.currentCryptoNetwork.blockchain_name,
          img: this.cryptoForm.image,
          coin: this.currentCryptoNetwork.coin,
          channel_address: this.currentCryptoNetwork.address,
          tx: "",
        };

        this.submitting = true;
        try {
          await this.requesRecharge(payload);
          this.$notify({
            title: this.$t("message.home.successTips"),
            message: this.$t("message.home.withdrawSuccess"),
            type: "success",
          });
          await this.requestSessionToken();
          this.$router.push("/userInfo/money-package");
        } catch (error) {
          console.error(error);
        } finally {
          this.submitting = false;
        }
      });
    },
    async submitBank() {
      if (!this.currentBankConfig) {
        this.$message.error(this.$t("message.home.noData"));
        return;
      }
      this.$refs.bankFormRef.validate(async (valid) => {
        if (!valid) {
          return;
        }
        if (Number(this.bankForm.amount) <= 0) {
          this.$message.error(this.$t("message.home.pleaseEnterAmount"));
          return;
        }
        const amount = Number(this.bankForm.amount);
        if (this.rechargeLimit.min && amount < this.rechargeLimit.min) {
          this.$message.warning(
            `${this.$t("message.home.充值价值不得小于最小限额")}${this.rechargeLimit.min}`
          );
          return;
        }
        if (this.rechargeLimit.max && amount > this.rechargeLimit.max) {
          this.$message.warning(
            `${this.$t("message.home.充值价值不得大于最大限额")}${this.rechargeLimit.max}`
          );
          return;
        }
        this.submitting = true;
        try {
          await this.requestSessionToken();
          const config = this.currentBankConfig || {};
          const bankPayload = {
            id: config.id,
            bankName: config.bankName,
            receiverName: config.receiverName,
            receiverAccount: config.receiverAccount,
            receiverCurrency: config.receiverCurrency,
            swiftCode: config.swiftCode,
            bankAddress: config.bankAddress,
            remark: config.remark,
          };
          const bankPayloadJson = JSON.stringify(bankPayload);
          const encodedBankPayload = encodeURIComponent(bankPayloadJson);
          const encodedAccount = encodeURIComponent(config.receiverAccount || "");
          const payload = {
            session_token: this.sessionToken,
            amount: amount,
            from: config.bankName || "",
            blockchain_name: "BANK",
            img: this.bankForm.image,
            coin: config.receiverCurrency,
            channel_address: encodedAccount,
            tx: config.swiftCode || "",
            ext_info: encodedBankPayload,
          };
          await this.requesRecharge(payload);
          this.$notify({
            title: this.$t("message.home.successTips"),
            message: this.$t("message.home.withdrawSuccess"),
            type: "success",
          });
          await this.requestSessionToken();
          this.$router.push("/userInfo/money-package");
        } catch (error) {
          console.error(error);
        } finally {
          this.submitting = false;
        }
      });
    },
    handleBeforeTabLeave(newName, oldName) {
      if (newName === "bank") {
        if (this.bankSwitchValue === 2) {
          this.$message.warning(this.$t("message.home.bankSwitchToService"));
          this.openCustomerService();
          return false;
        }
        if (!this.showBankTab) {
          return false;
        }
      }
      return true;
    },
    openCustomerService() {
      this.showOnlieService = true;
    },
    goBack() {
      this.$router.push("/userInfo/money-package");
    },
  },
};
</script>

<style lang="scss" scoped>
.recharge-page {
  max-width: 640px;
  padding: 16px 24px 40px;
  background: #fff;
}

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

.recharge-tabs ::v-deep(.el-tabs__nav-wrap::after) {
  height: 0;
}

.qr-section {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  .qr-preview {
    width: 132px;
    height: 132px;
    border: 1px solid #f0f0f0;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 20px;
  }
  .qr-placeholder {
    font-size: 12px;
    color: #999;
  }
}

.copy-btn {
  position: absolute;
  right: 15px;
  top: 32px;
  font-size: 12px;
  color: var(--main-color);
  cursor: pointer;
  &.disabled {
    color: #bbb;
    pointer-events: none;
  }
}

.upload-field ::v-deep(.el-upload) {
  width: 100%;
}

.upload-placeholder {
  border: 1px dashed #d9d9d9;
  border-radius: 4px;
  padding: 40px 0;
  text-align: center;
  color: #999;
}

.upload-preview {
  width: 100%;
  border-radius: 4px;
}

.submit-btn {
  width: 100%;
}

.bank-info-card {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 16px;
  background: #fafafa;
  margin-bottom: 16px;
}

.bank-info-row {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #333;
  margin-bottom: 10px;
  .label {
    width: 120px;
    color: #666;
  }
  .value {
    flex: 1;
    word-break: break-all;
  }
  .el-button {
    padding: 0 8px;
  }
}
</style>
