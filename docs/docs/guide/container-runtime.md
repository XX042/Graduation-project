# 容器实例插件

## 插件设置

登录管理员账号后，点击顶部的 `Admin` 进入管理页面。

![image](./imgs/03_admin.png)

在 `Plugins` 中进入 `Container Runtime` 配置页。

![image](./imgs/04_container_settings.png)

Docker 配置项说明：

- `Docker Flag Prefix`：实例内 Flag 前缀
- `Docker APIs URL`：Docker API 地址，默认 `unix://var/run/docker.sock`
- `Max Container Count`：最大容器数量，默认不限制
- `Max Renewal Time`：实例允许续期的最大时长

FRP 配置项说明：

- `FRP Http Domain Suffix`：启用域名转发时使用的后缀
- `FRP Direct Ip Address`：FRP 服务地址
- `FRP Direct Minimum Port`：最小端口
- `FRP Direct Maximum Port`：最大端口
- `FRP Config Template`：Frpc 热重载配置头模板

```ini
[common]
token = random_this
server_addr = frps
server_port = 80
admin_addr = 0.0.0.0
admin_port = 7400
```

## 题目设置

插件完成基础配置后，进入 `Challenges` 并点击新增按钮，即可创建容器实例型题目。

![image](./imgs/06_add_challenges.png)

题目环境字段说明：

- `Challenge Type`：选择 `dynamic_check_docker`
- `Deployment Type`：选择 `SINGLE-DOCKER-COMPOSE`
- `Dirname`：题目目录，相对 `source` 的路径
- `FRP Type`：`DIRECT` 为 IP 访问，`HTTP` 为域名访问
- `FRP Port`：题目容器内部端口
- `Name`：题目名称
- `Category`：题目分类
- `Write&Preview`：题目描述
- `Initial Value`：初始分值
- `Decay Limit`：分值衰减前允许的解题数量
- `Minimum Value`：最小分值

## 启动题目

点击 `Create` 完成配置后，普通用户即可在 `Challenges` 页面中看到对应题目。

![image](./imgs/08_open_chanllenge.png)

点击 `Launch` 可以为当前用户拉起一个新的题目实例。

![image](./imgs/09_launch.png)

实例启动成功后会生成访问地址。

![image](./imgs/10_launch_success.png)

访问该地址即可进入题目环境。

![image](./imgs/11_challenge.png)

## 自定义题目

示例题目位于 `plugins/container-runtime/source/test/` 目录下。

编写自定义 `Dockerfile` 时可以参考示例目录中的结构与挂载方式。
