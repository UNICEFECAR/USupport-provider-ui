import React, { useContext } from "react";
import { useTranslation } from "react-i18next";
import {
  Block,
  Error,
  Input,
  Grid,
  GridItem,
  InputPassword,
  Button,
  NewButton,
} from "@USupport-components-library/src";
import {
  logoVerticalSvg,
  logoVerticalDarkSvg,
  logoVerticalRomaniaPng,
} from "@USupport-components-library/assets";
import { ThemeContext } from "@USupport-components-library/utils";

import "./login.scss";

/**
 * Login
 *
 * Login block
 *
 * @return {jsx}
 */
export const Login = ({
  data,
  setData,
  handleLogin,
  handleForgotPassword,
  errors,
  isLoading,
}) => {
  const { t } = useTranslation("blocks", { keyPrefix: "login" });
  const { theme } = useContext(ThemeContext);
  const IS_RO = localStorage.getItem("country") === "RO";

  const handleChange = (field, value) => {
    const newData = { ...data };

    newData[field] = value;

    setData(newData);
  };

  return (
    <Block classes="login">
      <Grid md={8} lg={12} classes="login__grid">
        <GridItem md={8} lg={12} classes="login__grid__logo-item">
          <h2 className="login__grid__logo-item__heading">{t("heading")}</h2>
          <img
            src={
              IS_RO
                ? logoVerticalRomaniaPng
                : theme !== "light"
                  ? logoVerticalDarkSvg
                  : logoVerticalSvg
            }
            alt="Logo"
            className="login__grid__logo-item__logo"
          />
          <h2 className="login__grid__logo-item__heading">{t("provider")}</h2>
        </GridItem>
        <GridItem md={8} lg={12} classes="login__grid__content-item">
          <form onSubmit={handleLogin}>
            <Input
              label={t("email_label")}
              onChange={(value) =>
                handleChange("email", value.currentTarget.value)
              }
              placeholder={t("email_placeholder")}
              value={data.email}
            />
            <InputPassword
              classes="login__grid__content-item__input--password"
              label={t("password_label")}
              onChange={(value) =>
                handleChange("password", value.currentTarget.value)
              }
              placeholder={t("password_placeholder")}
              value={data.password}
            />
            <Button
              type="ghost"
              color="purple"
              classes="login__grid__forgot-password"
              label={t("forgot_password_label")}
              onClick={() => handleForgotPassword()}
            />
            {errors.submit ? <Error message={errors.submit} /> : null}
            <NewButton
              label={t("login_label")}
              size="lg"
              isFullWidth
              disabled={!data.email || !data.password}
              loading={isLoading}
            />
          </form>
        </GridItem>
      </Grid>
    </Block>
  );
};
