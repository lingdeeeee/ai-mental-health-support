 <template> 
    <div class="container">
      <div class="title">
        <div class="title-text">
          <h2>创建您的用户</h2>
          <p>请填写个人信息以创建您的用户</p>
        </div>
      </div>
      <div class="form-container">
        <el-form label-position="top" :model="formData" :rules="rules" ref="submitFormRef">
            <el-form-item label="用户名" prop="username">
               <el-input v-model="formData.username" placeholder="请输入用户名"size="large"/>
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
               <el-input v-model="formData.email" placeholder="请输入邮箱" />
            </el-form-item>
            <el-form-item label="昵称" prop="nickname">
               <el-input v-model="formData.nickname" placeholder="请输入昵称（可选）" />
            </el-form-item>
            <el-form-item label="手机号" prop="phone">
               <el-input v-model="formData.phone" placeholder="请输入手机号" />
            </el-form-item>
            <el-form-item label="密码" prop="password">
               <el-input v-model="formData.password" type="password" placeholder="请输入密码" show-password />
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
               <el-input v-model="formData.confirmPassword" type="password" placeholder="请确认密码" show-password />
            </el-form-item>
            <el-form-item>
               <el-button type="primary" @click="submitForm(submitFormRef)" class="btn" size="large">注册</el-button>
            </el-form-item>
        </el-form>
      </div>
    </div>
 </template>
 <script setup>
import { ref,reactive } from 'vue'
import { register } from '../api/frontend'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const formData = reactive({
    "username": "",
    "email": "",
    "nickname": "",
    "phone": "",
    "password": "",
    "confirmPassword": "",
    "gender": 0,
    "userType": 1
})

// 自定义正则校验器
const validateEmail = (rule, value, callback) => {
    if (!value) {
        callback(new Error('请输入邮箱'))
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)) {
        callback(new Error('请输入正确的邮箱格式'))
    } else {
        callback()
    }
}

const validatePhone = (rule, value, callback) => {
    if (!value) {
        callback()
    } else if (!/^1[3-9]\d{9}$/.test(value)) {
        callback(new Error('请输入正确的手机号格式'))
    } else {
        callback()
    }
}

const validatePassword = (rule, value, callback) => {
    if (!value) {
        callback(new Error('请输入密码'))
    } else if (value.length < 6) {
        callback(new Error('密码长度不能少于6位'))
    } else if (!/(?=.*[a-zA-Z])(?=.*\d)/.test(value)) {
        callback(new Error('密码需包含字母和数字'))
    } else {
        // 如果确认密码已填写，触发确认密码的重新校验
        if (formData.confirmPassword) {
            submitFormRef.value?.validateField('confirmPassword')
        }
        callback()
    }
}

const validateConfirmPassword = (rule, value, callback) => {
    if (!value) {
        callback(new Error('请确认密码'))
    } else if (value !== formData.password) {
        callback(new Error('两次输入的密码不一致'))
    } else {
        callback()
    }
}

const rules = reactive({
   username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度为2-20个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, validator: validateEmail, trigger: 'blur' }
  ],
  phone: [
    { validator: validatePhone, trigger: 'blur' }
  ],
  password: [
    { required: true, validator: validatePassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, validator: validateConfirmPassword, trigger: 'blur' }
  ],
})
const router = useRouter()
const submitFormRef = ref(null)
const submitForm = async (formEl) => {
    if(!formEl) {
        return
    }
    formEl.validate(async (valid,fields) => {
      if(!valid) return
      register(formData).then(({data}) => {
         if(!data){
            ElMessage.success('注册成功')
            router.push('/auth/login')
         }else if(data.code ==='BUSINESS_ERROR'){
            ElMessage.error(data.message)
         }
      })
})
}

</script>
 <style lang="scss" scoped> 
 .container {
    width: 384px;
    .flex-box {
        display: flex;
        align-items: center;
    }
    .title {
        .title-text {
            text-align: center;
            h2 {
                font-size: 36px;
                margin-bottom: 10px;
            }
            p {
                font-size: 18px;
                color: #6b7280;
            }
        }
    }
    .form-container {
        margin-top: 30px;
        .btn {
            margin-top: 40px;
            width: 100%;
        }
        .footer {
            padding: 30px;
            text-align: center;
        }
    }
}
</style>