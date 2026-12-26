import styles from "./home.module.css";

const Host = ({ children }) => <span data-field="host">{children}</span>;
const Port = ({ children }) => <span data-field="port">{children}</span>;
const Quiet = ({ children }) => <span className={styles.codeQuiet}>{children}</span>;

/** What goes in, what you write, what you get. From the package's README. */
export function ConfigExample() {
  return (
    <div className={styles.example} lang="en" translate="no">
      <figure>
        <figcaption>.env.local</figcaption>
        <pre>
          <code>
            <Host>APP_HOST=localhost</Host>
            {"\n"}
            <Port>APP_PORT=8080</Port>
          </code>
        </pre>
      </figure>
      <figure>
        <figcaption>main.go</figcaption>
        <pre>
          <code>
            <Quiet>type</Quiet> Config <Quiet>struct</Quiet> {"{\n  "}
            <Host>Host string</Host>
            {"\n  "}
            <Port>Port int</Port>
            {"\n}\n\n"}
            <Quiet>var</Quiet> cfg Config{"\n"}
            err := config.Parse({"\n"}
            {'  "app", &cfg, ".env.local",\n)'}
          </code>
        </pre>
      </figure>
      <figure>
        <figcaption>cfg</figcaption>
        <pre>
          <code>
            <Host>cfg.Host  {'"localhost"'}</Host>
            {"\n"}
            <Port>cfg.Port  8080</Port>
          </code>
        </pre>
      </figure>
    </div>
  );
}
