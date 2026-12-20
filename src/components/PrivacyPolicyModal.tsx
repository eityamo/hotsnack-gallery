import Modal from "./Modal";

export default function PrivacyPolicyModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="プライバシーポリシー" onClose={onClose}>
      <div className="prose-legal">

        <h3>
          お客様から取得する情報
        </h3>
        <p>
          当社は、お客様から以下の情報を取得します。
        </p>
        <ul>
          <li>表示したページと、その直前に見ていたページ（参照元）のURL</li>
          <li>ブラウザ、OS、端末の種類</li>
          <li>アクセス元の国</li>
          <li>ページの表示にかかった時間</li>
          <li>作品への「いいね」「微妙」の回数（誰が押したかは記録しません）</li>
        </ul>

        <h3>
          お客様の情報を利用する目的
        </h3>
        <p>
          当社は、お客様から取得した情報を、以下の目的のために利用します。
        </p>
        <ul>
          <li>お客様の当社サービスの利用履歴を管理するため</li>
          <li>
            ユーザーの行動履歴を分析し、当社の維持改善に役立てるため
          </li>
          <li>市場分析、マーケティングのため</li>
          <li>お客様からのお問い合わせに対応するため</li>
          <li>当社の規約や法令に違反する行為に対応するため</li>
          <li>
            当社サービスの変更、提供中止、終了、契約解除をご連絡するため
          </li>
          <li>当社規約の変更等を通知するため</li>
          <li>
            以上の他、当社サービスの提供、維持、保護及び改善のため
          </li>
        </ul>

        <h3>
          安全管理のために講じた措置
        </h3>
        <p>
          当社が、お客様から取得した情報に関して安全管理のために講じた措置につきましては、末尾記載のお問い合わせ先にご連絡をいただきましたら、法令の定めに従い個別にご回答させていただきます。
        </p>

        <h3>第三者提供</h3>
        <p>
          当社は、お客様から取得する情報のうち、個人データ（個人情報保護法第２条第６項）に該当するものついては、あらかじめお客様の同意を得ずに、第三者（日本国外にある者を含みます。）に提供しません。
        </p>
        <p>
          但し、次の場合は除きます。
        </p>
        <ul>
          <li>個人データの取扱いを外部に委託する場合</li>
          <li>当社や当社サービスが買収された場合</li>
          <li>
            事業パートナーと共同利用する場合（具体的な共同利用がある場合は、その内容を別途公表します。）
          </li>
          <li>
            その他、法律によって合法的に第三者提供が許されている場合
          </li>
        </ul>

        <h3>アクセス解析ツール</h3>
        <p>
          当社は、アクセス解析のために、Cloudflare, Inc. の「Cloudflare Web Analytics」を利用しています。ページの表示回数、参照元、ブラウザ、国などを集計するもので、Cookieは使用しません。計測のため、これらの情報は同社に送信されます。詳しくは
          <a
            href="https://www.cloudflare.com/web-analytics/"
            className="text-accent underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Cloudflare Web Analyticsの説明
          </a>
          をご覧ください。
        </p>

        <h3>
          プライバシーポリシーの変更
        </h3>
        <p>
          当社は、必要に応じて、このプライバシーポリシーの内容を変更します。この場合、変更後のプライバシーポリシーの施行時期と内容を適切な方法により周知または通知します。
        </p>

        <h3>お問い合わせ</h3>
        <p>
          お問い合わせの際は、公式アカウントのメッセージにて承ります。
        </p>
        <p className="text-right">2022年07月25日 制定</p>
        <p className="text-right">2026年12月20日 改定</p>
        <div className="text-center mt-2">
          <a
            href="https://twitter.com/eityamo"
            className="text-accent underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            @eityamo
          </a>
        </div>
      </div>
    </Modal>
  );
}
